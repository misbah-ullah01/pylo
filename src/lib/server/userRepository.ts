import crypto from "node:crypto";
import {
  LESSONS_BY_ID,
  getWorldNumberForLesson,
  isLessonUnlocked,
} from "@/data/curriculum";
import {
  AUTH_MAX_FAILED_LOGINS,
  AUTH_RATE_WINDOW_MS,
  type UserRole,
  hashPassword,
  isAdminEmail,
  normalizeUsername,
  verifyPasswordHash,
} from "./security";
import {
  createSupabaseServerClient,
  createSupabaseServiceClient,
  isSupabaseServiceConfigured,
} from "./supabase";

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  grade: number;
  role: UserRole;
  parentId: string | null;
  placementWorld: number;
  timezone: string;
  createdAt: string;
}

export interface UserLearningState {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  grade: number;
  role: UserRole;
  placementWorld: number;
  completed: Record<string, 1 | 2 | 3>;
  starsEarned: number;
  lessonsCompleted: number;
  streakDays: number;
  freezesLeft: number;
  lastActiveDate: string | null;
}

export interface ParentChildReport {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  grade: number;
  placementWorld: number;
  starsEarned: number;
  lessonsCompleted: number;
  streakDays: number;
  freezesLeft: number;
  lastActiveDate: string | null;
  recentSkills: string[];
  questionToAsk: string;
  createdAt: string;
}

export interface AdminUserSummary {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  grade: number;
  role: UserRole;
  parentId: string | null;
  placementWorld: number;
  starsEarned: number;
  lessonsCompleted: number;
  streakDays: number;
  freezesLeft: number;
  lastActiveDate: string | null;
  createdAt: string;
}

export interface AuditLogEntry {
  id: number;
  actorId: string | null;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string | null;
  createdAt: string;
}

interface InMemoryUser extends UserProfile {
  passwordHash: string;
}

interface StreakRecord {
  current: number;
  longest: number;
  lastActiveDate: string | null;
  freezes: number;
}

function getLocalDateInTimezone(timezone: string, now = new Date()): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(now);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

function daysBetweenIso(prevIso: string, currIso: string): number {
  const a = Date.parse(`${prevIso}T00:00:00Z`);
  const b = Date.parse(`${currIso}T00:00:00Z`);
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

function buildConversationPrompt(completedIds: string[]): {
  recentSkills: string[];
  questionToAsk: string;
} {
  if (completedIds.length === 0) {
    return {
      recentSkills: ["Ready to start World 1: Robot Village"],
      questionToAsk:
        "Ask them: 'What instructions would you give a robot to walk across your room?'",
    };
  }
  const latestId = completedIds[completedIds.length - 1];
  const latest = LESSONS_BY_ID[latestId];
  const skills = completedIds
    .slice(-4)
    .map((id) => LESSONS_BY_ID[id]?.title)
    .filter((v): v is string => Boolean(v));
  const questionToAsk = latest
    ? `Ask them: 'In "${latest.title}", how did you predict what the code would do before running it?'`
    : "Ask them: 'Show me one bug you caught and fixed today!'";
  return { recentSkills: skills, questionToAsk };
}

class MemoryUserStore {
  users = new Map<string, InMemoryUser>();
  userIdByEmail = new Map<string, string>();
  userIdByUsername = new Map<string, string>();
  progress = new Map<
    string,
    { userId: string; exerciseId: string; stars: 1 | 2 | 3; completedAt: string }
  >();
  streaks = new Map<string, StreakRecord>();
  auditLogs: AuditLogEntry[] = [];
  failedLoginAttempts = new Map<string, number[]>();

  logAudit(
    actorId: string | null,
    actorRole: string,
    action: string,
    targetType: string,
    targetId: string | null,
  ) {
    this.auditLogs.push({
      id: this.auditLogs.length + 1,
      actorId,
      actorRole,
      action,
      targetType,
      targetId,
      createdAt: new Date().toISOString(),
    });
  }

  checkLoginRateLimit(key: string, now = Date.now()): boolean {
    const history = (this.failedLoginAttempts.get(key) ?? []).filter(
      (ts) => now - ts < AUTH_RATE_WINDOW_MS,
    );
    this.failedLoginAttempts.set(key, history);
    return history.length < AUTH_MAX_FAILED_LOGINS;
  }

  recordFailedLogin(key: string, now = Date.now()): void {
    const history = (this.failedLoginAttempts.get(key) ?? []).filter(
      (ts) => now - ts < AUTH_RATE_WINDOW_MS,
    );
    history.push(now);
    this.failedLoginAttempts.set(key, history);
  }

  clearFailedLogins(key: string): void {
    this.failedLoginAttempts.delete(key);
  }
}

const globalForUserStore = globalThis as unknown as {
  __pyloUserStoreV2?: MemoryUserStore;
};

function getMemoryStore(): MemoryUserStore {
  if (!globalForUserStore.__pyloUserStoreV2) {
    globalForUserStore.__pyloUserStoreV2 = new MemoryUserStore();
  }
  return globalForUserStore.__pyloUserStoreV2;
}

async function writeAuditLog(
  actorId: string | null,
  actorRole: string,
  action: string,
  targetType: string,
  targetId: string | null,
) {
  if (!isSupabaseServiceConfigured()) {
    getMemoryStore().logAudit(actorId, actorRole, action, targetType, targetId);
    return;
  }
  const db = createSupabaseServiceClient();
  await db.from("audit_log").insert({
    actor_id: actorId,
    actor_role: actorRole,
    action,
    target_type: targetType,
    target_id: targetId,
    metadata: {},
  });
}

function defaultUsernameFromEmail(email: string): string {
  const base = email
    .split("@")[0]
    .replace(/[^a-zA-Z0-9_]/g, "")
    .slice(0, 16)
    .toLowerCase();
  const suffix = crypto.randomBytes(2).toString("hex");
  return `${base || "coder"}_${suffix}`;
}

// ============================================================================
// Registration & Login (Supports Student, Parent, Admin + Unique Usernames)
// ============================================================================

export async function registerUser(input: {
  name: string;
  username?: string;
  email: string;
  password: string;
  avatar: string;
  grade: number;
  accountType?: "student" | "parent";
  parentId?: string | null;
  timezone?: string;
}): Promise<
  | { ok: true; user: UserProfile }
  | { ok: false; status: number; error: string }
> {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  const username = input.username
    ? normalizeUsername(input.username)
    : defaultUsernameFromEmail(email);

  // Never allow public escalation to admin; only PYLO_ADMIN_EMAILS gets 'admin'
  const role: UserRole = isAdminEmail(email)
    ? "admin"
    : input.parentId
      ? "student"
      : input.accountType === "parent"
        ? "parent"
        : "student";

  const timezone = input.timezone || "Asia/Karachi";

  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();

    // Check username uniqueness (case-insensitive) BEFORE creating auth user
    const { data: dupUser } = await db
      .from("profiles")
      .select("id")
      .ilike("username", username)
      .maybeSingle();

    if (dupUser) {
      return {
        ok: false,
        status: 409,
        error: `Username "${username}" is already taken. Please choose another unique username.`,
      };
    }

    const { data: createdAuth, error: authErr } = await db.auth.admin.createUser({
      email,
      password: input.password,
      email_confirm: true,
      user_metadata: { name, username, avatar: input.avatar, grade: input.grade },
    });

    if (authErr || !createdAuth.user) {
      const msg = authErr?.message?.toLowerCase() ?? "";
      if (msg.includes("already") || msg.includes("registered") || msg.includes("exists")) {
        return {
          ok: false,
          status: 409,
          error: "An account with this email already exists. Please sign in instead.",
        };
      }
      return {
        ok: false,
        status: 400,
        error: authErr?.message || "Could not create account.",
      };
    }

    const userId = createdAuth.user.id;
    const { data: profile, error: profErr } = await db
      .from("profiles")
      .insert({
        id: userId,
        name,
        username,
        email,
        avatar: input.avatar,
        grade: input.grade,
        role,
        parent_id: input.parentId ?? null,
        placement_world: 1,
        timezone,
      })
      .select(
        "id, name, username, email, avatar, grade, role, parent_id, placement_world, timezone, created_at",
      )
      .single();

    if (profErr || !profile) {
      await db.auth.admin.deleteUser(userId);
      const msg = profErr?.message?.toLowerCase() ?? "";
      if (msg.includes("username")) {
        return {
          ok: false,
          status: 409,
          error: `Username "${username}" is already taken. Please choose another.`,
        };
      }
      return {
        ok: false,
        status: 500,
        error: profErr?.message || "Failed to create user profile.",
      };
    }

    await db.from("streaks").insert({
      user_id: userId,
      current: 0,
      longest: 0,
      last_active_date: null,
      freezes: 0,
    });

    await writeAuditLog(
      input.parentId ?? userId,
      input.parentId ? "parent" : role,
      input.parentId ? "parent_registered_child" : "user_registered",
      "profile",
      userId,
    );

    return {
      ok: true,
      user: {
        id: profile.id,
        name: profile.name,
        username: profile.username,
        email: profile.email,
        avatar: profile.avatar,
        grade: profile.grade,
        role: profile.role as UserRole,
        parentId: profile.parent_id,
        placementWorld: profile.placement_world ?? 1,
        timezone: profile.timezone,
        createdAt: profile.created_at,
      },
    };
  }

  // In-memory fallback (unit tests / local preview without service role key)
  const mem = getMemoryStore();
  if (mem.userIdByEmail.has(email)) {
    return {
      ok: false,
      status: 409,
      error: "An account with this email already exists. Please sign in instead.",
    };
  }
  if (mem.userIdByUsername.has(username)) {
    return {
      ok: false,
      status: 409,
      error: `Username "${username}" is already taken. Please choose another unique username.`,
    };
  }

  const id = crypto.randomUUID();
  const record: InMemoryUser = {
    id,
    name,
    username,
    email,
    avatar: input.avatar,
    grade: input.grade,
    role,
    parentId: input.parentId ?? null,
    placementWorld: 1,
    timezone,
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  mem.users.set(id, record);
  mem.userIdByEmail.set(email, id);
  mem.userIdByUsername.set(username, id);
  mem.streaks.set(id, {
    current: 0,
    longest: 0,
    lastActiveDate: null,
    freezes: 0,
  });
  mem.logAudit(
    input.parentId ?? id,
    input.parentId ? "parent" : role,
    input.parentId ? "parent_registered_child" : "user_registered",
    "profile",
    id,
  );

  return {
    ok: true,
    user: {
      id: record.id,
      name: record.name,
      username: record.username,
      email: record.email,
      avatar: record.avatar,
      grade: record.grade,
      role: record.role,
      parentId: record.parentId,
      placementWorld: record.placementWorld,
      timezone: record.timezone,
      createdAt: record.createdAt,
    },
  };
}

/**
 * Login with EITHER email OR unique username + password!
 */
export async function loginUser(
  rawIdentifier: string,
  password: string,
  ip: string,
): Promise<
  | { ok: true; user: UserProfile }
  | { ok: false; status: number; error: string }
> {
  const identifier = rawIdentifier.trim().toLowerCase();
  const mem = getMemoryStore();
  const idKey = `login:${identifier}`;
  const ipKey = `ip:${ip}`;

  if (!mem.checkLoginRateLimit(idKey) || !mem.checkLoginRateLimit(ipKey)) {
    return {
      ok: false,
      status: 429,
      error:
        "Too many failed sign-in attempts. Please wait 15 minutes and try again.",
    };
  }

  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    let emailToUse = identifier;

    // If user typed a username (no '@'), resolve to their account email server-side
    if (!identifier.includes("@")) {
      const { data: foundByUsername } = await db
        .from("profiles")
        .select("email")
        .ilike("username", identifier)
        .maybeSingle();

      if (!foundByUsername?.email) {
        mem.recordFailedLogin(idKey);
        mem.recordFailedLogin(ipKey);
        return {
          ok: false,
          status: 401,
          error: "Invalid username/email or password.",
        };
      }
      emailToUse = foundByUsername.email;
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: emailToUse,
      password,
    });
    if (error || !data.user) {
      mem.recordFailedLogin(idKey);
      mem.recordFailedLogin(ipKey);
      return {
        ok: false,
        status: 401,
        error: "Invalid username/email or password.",
      };
    }

    mem.clearFailedLogins(idKey);
    const userId = data.user.id;
    const isAdmin = isAdminEmail(emailToUse);
    const meta = (data.user.user_metadata ?? {}) as {
      name?: string;
      username?: string;
      avatar?: string;
      grade?: number;
    };

    const { data: existing } = await db
      .from("profiles")
      .select(
        "id, name, username, email, avatar, grade, role, parent_id, placement_world, timezone, created_at",
      )
      .eq("id", userId)
      .maybeSingle();

    if (existing) {
      if (isAdmin && existing.role !== "admin") {
        await db.from("profiles").update({ role: "admin" }).eq("id", userId);
        existing.role = "admin";
      }
      await writeAuditLog(userId, existing.role, "user_logged_in", "profile", userId);
      return {
        ok: true,
        user: {
          id: existing.id,
          name: existing.name,
          username: existing.username,
          email: existing.email,
          avatar: existing.avatar,
          grade: existing.grade,
          role: existing.role as UserRole,
          parentId: existing.parent_id,
          placementWorld: existing.placement_world ?? 1,
          timezone: existing.timezone,
          createdAt: existing.created_at,
        },
      };
    }

    const generatedUsername =
      meta.username || defaultUsernameFromEmail(emailToUse);
    const role: UserRole = isAdmin ? "admin" : "student";
    const { data: inserted } = await db
      .from("profiles")
      .insert({
        id: userId,
        name: meta.name || emailToUse.split("@")[0] || "Explorer",
        username: generatedUsername,
        email: emailToUse,
        avatar: meta.avatar || "snow-leopard",
        grade: typeof meta.grade === "number" ? meta.grade : 6,
        role,
        parent_id: null,
        placement_world: 1,
        timezone: "Asia/Karachi",
      })
      .select(
        "id, name, username, email, avatar, grade, role, parent_id, placement_world, timezone, created_at",
      )
      .single();

    await db.from("streaks").upsert(
      { user_id: userId, current: 0, longest: 0, last_active_date: null, freezes: 0 },
      { onConflict: "user_id" },
    );

    if (inserted) {
      return {
        ok: true,
        user: {
          id: inserted.id,
          name: inserted.name,
          username: inserted.username,
          email: inserted.email,
          avatar: inserted.avatar,
          grade: inserted.grade,
          role: inserted.role as UserRole,
          parentId: inserted.parent_id,
          placementWorld: inserted.placement_world ?? 1,
          timezone: inserted.timezone,
          createdAt: inserted.created_at,
        },
      };
    }
  }

  // Local memory fallback
  const existingId = identifier.includes("@")
    ? mem.userIdByEmail.get(identifier)
    : mem.userIdByUsername.get(identifier);
  const existing = existingId ? mem.users.get(existingId) : undefined;
  if (!existing || !verifyPasswordHash(password, existing.passwordHash)) {
    mem.recordFailedLogin(idKey);
    mem.recordFailedLogin(ipKey);
    return {
      ok: false,
      status: 401,
      error: "Invalid username/email or password.",
    };
  }

  mem.clearFailedLogins(idKey);
  mem.logAudit(existing.id, existing.role, "user_logged_in", "profile", existing.id);
  return {
    ok: true,
    user: {
      id: existing.id,
      name: existing.name,
      username: existing.username,
      email: existing.email,
      avatar: existing.avatar,
      grade: existing.grade,
      role: existing.role,
      parentId: existing.parentId,
      placementWorld: existing.placementWorld,
      timezone: existing.timezone,
      createdAt: existing.createdAt,
    },
  };
}

export async function getUserById(userId: string): Promise<UserProfile | null> {
  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    const { data } = await db
      .from("profiles")
      .select(
        "id, name, username, email, avatar, grade, role, parent_id, placement_world, timezone, created_at",
      )
      .eq("id", userId)
      .maybeSingle();
    if (!data) return null;
    return {
      id: data.id,
      name: data.name,
      username: data.username,
      email: data.email,
      avatar: data.avatar,
      grade: data.grade,
      role: data.role as UserRole,
      parentId: data.parent_id,
      placementWorld: data.placement_world ?? 1,
      timezone: data.timezone,
      createdAt: data.created_at,
    };
  }

  const u = getMemoryStore().users.get(userId);
  if (!u) return null;
  return {
    id: u.id,
    name: u.name,
    username: u.username,
    email: u.email,
    avatar: u.avatar,
    grade: u.grade,
    role: u.role,
    parentId: u.parentId,
    placementWorld: u.placementWorld,
    timezone: u.timezone,
    createdAt: u.createdAt,
  };
}

export async function setPlacementWorld(
  userId: string,
  worldNumber: number,
): Promise<boolean> {
  const clamped = Math.max(1, Math.min(4, Math.floor(worldNumber)));
  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    const { error } = await db
      .from("profiles")
      .update({ placement_world: clamped })
      .eq("id", userId);
    return !error;
  }
  const u = getMemoryStore().users.get(userId);
  if (!u) return false;
  u.placementWorld = Math.max(u.placementWorld, clamped);
  return true;
}

// ============================================================================
// Learning Progress & Streaks
// ============================================================================

export async function getUserLearningState(
  userId: string,
): Promise<UserLearningState | null> {
  const user = await getUserById(userId);
  if (!user) return null;

  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    const [{ data: progRows }, { data: streakRow }] = await Promise.all([
      db.from("progress").select("exercise_id, stars").eq("user_id", userId),
      db
        .from("streaks")
        .select("current, longest, last_active_date, freezes")
        .eq("user_id", userId)
        .maybeSingle(),
    ]);

    const completed: Record<string, 1 | 2 | 3> = {};
    let starsEarned = 0;
    let lessonsCompleted = 0;
    for (const row of progRows ?? []) {
      if (row.stars > 0) {
        completed[row.exercise_id] = row.stars as 1 | 2 | 3;
        starsEarned += row.stars;
        lessonsCompleted += 1;
      }
    }

    return {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      avatar: user.avatar,
      grade: user.grade,
      role: user.role,
      placementWorld: user.placementWorld,
      completed,
      starsEarned,
      lessonsCompleted,
      streakDays: streakRow?.current ?? 0,
      freezesLeft: streakRow?.freezes ?? 0,
      lastActiveDate: streakRow?.last_active_date ?? null,
    };
  }

  const mem = getMemoryStore();
  const completed: Record<string, 1 | 2 | 3> = {};
  let starsEarned = 0;
  let lessonsCompleted = 0;
  for (const p of mem.progress.values()) {
    if (p.userId === userId) {
      completed[p.exerciseId] = p.stars;
      starsEarned += p.stars;
      lessonsCompleted += 1;
    }
  }
  const streak = mem.streaks.get(userId) ?? {
    current: 0,
    longest: 0,
    lastActiveDate: null,
    freezes: 0,
  };

  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    avatar: user.avatar,
    grade: user.grade,
    role: user.role,
    placementWorld: user.placementWorld,
    completed,
    starsEarned,
    lessonsCompleted,
    streakDays: streak.current,
    freezesLeft: streak.freezes,
    lastActiveDate: streak.lastActiveDate,
  };
}

export async function recordUserProgress(
  userId: string,
  lessonId: string,
  stars: 1 | 2 | 3,
  now = new Date(),
): Promise<
  | { ok: true; state: UserLearningState }
  | { ok: false; status: number; error: string }
> {
  if (!LESSONS_BY_ID[lessonId]) {
    return { ok: false, status: 400, error: "Unknown lesson ID." };
  }

  const currState = await getUserLearningState(userId);
  if (!currState) {
    return { ok: false, status: 404, error: "User account not found." };
  }

  const canPreviewAll = currState.role === "admin" || currState.role === "parent";
  const unlockedByPlacement =
    getWorldNumberForLesson(lessonId) <= currState.placementWorld &&
    lessonId.endsWith("-l01");

  if (
    !canPreviewAll &&
    !unlockedByPlacement &&
    !isLessonUnlocked(lessonId, currState.completed, currState.placementWorld)
  ) {
    return {
      ok: false,
      status: 403,
      error: "Complete the previous lesson first to unlock this one.",
    };
  }

  const prevStars: number = currState.completed[lessonId] ?? 0;
  const bestStars = Math.max(prevStars, stars) as 1 | 2 | 3;

  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    const user = await getUserById(userId);
    const timezone = user?.timezone || "Asia/Karachi";

    await db.from("progress").upsert(
      {
        user_id: userId,
        exercise_id: lessonId,
        stars: bestStars,
        completed_at: now.toISOString(),
      },
      { onConflict: "user_id,exercise_id" },
    );

    await db.from("attempts").insert({
      user_id: userId,
      exercise_id: lessonId,
      content_version: "v2.0.0",
      passed: true,
      hints_used: Math.max(0, 3 - stars),
    });

    const { data: streakRow } = await db
      .from("streaks")
      .select("current, longest, last_active_date, freezes")
      .eq("user_id", userId)
      .maybeSingle();

    let current = streakRow?.current ?? 0;
    let longest = streakRow?.longest ?? 0;
    let freezes = streakRow?.freezes ?? 0;
    const lastActiveDate = streakRow?.last_active_date ?? null;
    const today = getLocalDateInTimezone(timezone, now);

    if (!lastActiveDate) {
      current = 1;
    } else {
      const diff = daysBetweenIso(lastActiveDate, today);
      if (diff === 1) {
        current += 1;
        if (current % 3 === 0 && freezes < 3) freezes += 1;
      } else if (diff === 2 && freezes > 0) {
        freezes -= 1;
        current += 1;
      } else if (diff > 1) {
        current = 1;
      }
    }

    if (LESSONS_BY_ID[lessonId].isBoss && prevStars === 0 && freezes < 3) {
      freezes += 1;
    }
    longest = Math.max(longest, current);

    await db.from("streaks").upsert(
      {
        user_id: userId,
        current,
        longest,
        last_active_date: today,
        freezes,
      },
      { onConflict: "user_id" },
    );

    const nextState = await getUserLearningState(userId);
    return { ok: true, state: nextState! };
  }

  // Memory fallback
  const mem = getMemoryStore();
  const u = mem.users.get(userId)!;
  mem.progress.set(`${userId}:${lessonId}`, {
    userId,
    exerciseId: lessonId,
    stars: bestStars,
    completedAt: now.toISOString(),
  });

  const streak = mem.streaks.get(userId) ?? {
    current: 0,
    longest: 0,
    lastActiveDate: null,
    freezes: 0,
  };
  const today = getLocalDateInTimezone(u.timezone, now);
  if (!streak.lastActiveDate) {
    streak.current = 1;
  } else {
    const diff = daysBetweenIso(streak.lastActiveDate, today);
    if (diff === 1) {
      streak.current += 1;
      if (streak.current % 3 === 0 && streak.freezes < 3) streak.freezes += 1;
    } else if (diff === 2 && streak.freezes > 0) {
      streak.freezes -= 1;
      streak.current += 1;
    } else if (diff > 1) {
      streak.current = 1;
    }
  }
  if (LESSONS_BY_ID[lessonId].isBoss && prevStars === 0 && streak.freezes < 3) {
    streak.freezes += 1;
  }
  streak.longest = Math.max(streak.longest, streak.current);
  streak.lastActiveDate = today;
  mem.streaks.set(userId, streak);

  const nextState = await getUserLearningState(userId);
  return { ok: true, state: nextState! };
}

// ============================================================================
// Parent Control Panel Operations (Strictly scoped to parent's own children!)
// ============================================================================

export async function parentListChildren(
  parentId: string,
): Promise<ParentChildReport[]> {
  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    const { data: children } = await db
      .from("profiles")
      .select("id, name, username, email, avatar, grade, placement_world, created_at")
      .eq("parent_id", parentId)
      .order("created_at", { ascending: true });

    if (!children || children.length === 0) return [];
    const childIds = children.map((c) => c.id);

    const [{ data: progRows }, { data: streakRows }] = await Promise.all([
      db
        .from("progress")
        .select("user_id, exercise_id, stars, completed_at")
        .in("user_id", childIds)
        .order("completed_at", { ascending: true }),
      db
        .from("streaks")
        .select("user_id, current, freezes, last_active_date")
        .in("user_id", childIds),
    ]);

    const progByChild = new Map<string, { stars: number; ids: string[] }>();
    for (const r of progRows ?? []) {
      if (r.stars > 0) {
        const curr = progByChild.get(r.user_id) ?? { stars: 0, ids: [] };
        curr.stars += r.stars;
        curr.ids.push(r.exercise_id);
        progByChild.set(r.user_id, curr);
      }
    }

    const streakByChild = new Map<
      string,
      { current: number; freezes: number; lastActiveDate: string | null }
    >();
    for (const r of streakRows ?? []) {
      streakByChild.set(r.user_id, {
        current: r.current ?? 0,
        freezes: r.freezes ?? 0,
        lastActiveDate: r.last_active_date ?? null,
      });
    }

    return children.map((c) => {
      const prog = progByChild.get(c.id) ?? { stars: 0, ids: [] };
      const st = streakByChild.get(c.id) ?? {
        current: 0,
        freezes: 0,
        lastActiveDate: null,
      };
      const { recentSkills, questionToAsk } = buildConversationPrompt(prog.ids);
      return {
        id: c.id,
        name: c.name,
        username: c.username,
        email: c.email,
        avatar: c.avatar,
        grade: c.grade,
        placementWorld: c.placement_world ?? 1,
        starsEarned: prog.stars,
        lessonsCompleted: prog.ids.length,
        streakDays: st.current,
        freezesLeft: st.freezes,
        lastActiveDate: st.lastActiveDate,
        recentSkills,
        questionToAsk,
        createdAt: c.created_at,
      };
    });
  }

  const mem = getMemoryStore();
  const out: ParentChildReport[] = [];
  for (const u of mem.users.values()) {
    if (u.parentId !== parentId) continue;
    const ids: string[] = [];
    let stars = 0;
    for (const p of mem.progress.values()) {
      if (p.userId === u.id) {
        stars += p.stars;
        ids.push(p.exerciseId);
      }
    }
    const st = mem.streaks.get(u.id);
    const { recentSkills, questionToAsk } = buildConversationPrompt(ids);
    out.push({
      id: u.id,
      name: u.name,
      username: u.username,
      email: u.email,
      avatar: u.avatar,
      grade: u.grade,
      placementWorld: u.placementWorld,
      starsEarned: stars,
      lessonsCompleted: ids.length,
      streakDays: st?.current ?? 0,
      freezesLeft: st?.freezes ?? 0,
      lastActiveDate: st?.lastActiveDate ?? null,
      recentSkills,
      questionToAsk,
      createdAt: u.createdAt,
    });
  }
  return out;
}

export async function parentResetChildPassword(
  parentId: string,
  childId: string,
  newPassword: string,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    const { data: child } = await db
      .from("profiles")
      .select("id, parent_id")
      .eq("id", childId)
      .maybeSingle();

    if (!child || child.parent_id !== parentId) {
      return {
        ok: false,
        status: 403,
        error: "You can only reset passwords for your own registered children.",
      };
    }

    const { error } = await db.auth.admin.updateUserById(childId, {
      password: newPassword,
    });
    if (error) {
      return {
        ok: false,
        status: 400,
        error: error.message || "Could not reset child's password.",
      };
    }

    await writeAuditLog(
      parentId,
      "parent",
      "parent_reset_child_password",
      "profile",
      childId,
    );
    return { ok: true };
  }

  const mem = getMemoryStore();
  const child = mem.users.get(childId);
  if (!child || child.parentId !== parentId) {
    return {
      ok: false,
      status: 403,
      error: "You can only reset passwords for your own registered children.",
    };
  }
  child.passwordHash = hashPassword(newPassword);
  mem.logAudit(
    parentId,
    "parent",
    "parent_reset_child_password",
    "profile",
    childId,
  );
  return { ok: true };
}

// ============================================================================
// Admin Operations (Strictly gated by adminGuard.ts)
// ============================================================================

export async function adminListAllUsers(): Promise<AdminUserSummary[]> {
  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    const [{ data: profiles }, { data: progRows }, { data: streakRows }] =
      await Promise.all([
        db
          .from("profiles")
          .select(
            "id, name, username, email, avatar, grade, role, parent_id, placement_world, created_at",
          )
          .order("created_at", { ascending: false }),
        db.from("progress").select("user_id, stars"),
        db.from("streaks").select("user_id, current, freezes, last_active_date"),
      ]);

    const progMap = new Map<string, { stars: number; count: number }>();
    for (const r of progRows ?? []) {
      if (r.stars > 0) {
        const curr = progMap.get(r.user_id) ?? { stars: 0, count: 0 };
        curr.stars += r.stars;
        curr.count += 1;
        progMap.set(r.user_id, curr);
      }
    }

    const streakMap = new Map<
      string,
      { current: number; freezes: number; lastActiveDate: string | null }
    >();
    for (const r of streakRows ?? []) {
      streakMap.set(r.user_id, {
        current: r.current ?? 0,
        freezes: r.freezes ?? 0,
        lastActiveDate: r.last_active_date ?? null,
      });
    }

    return (profiles ?? []).map((p) => {
      const prog = progMap.get(p.id) ?? { stars: 0, count: 0 };
      const st = streakMap.get(p.id) ?? {
        current: 0,
        freezes: 0,
        lastActiveDate: null,
      };
      return {
        id: p.id,
        name: p.name,
        username: p.username,
        email: p.email,
        avatar: p.avatar,
        grade: p.grade,
        role: p.role as UserRole,
        parentId: p.parent_id,
        placementWorld: p.placement_world ?? 1,
        starsEarned: prog.stars,
        lessonsCompleted: prog.count,
        streakDays: st.current,
        freezesLeft: st.freezes,
        lastActiveDate: st.lastActiveDate,
        createdAt: p.created_at,
      };
    });
  }

  const mem = getMemoryStore();
  const out: AdminUserSummary[] = [];
  for (const u of mem.users.values()) {
    let starsEarned = 0;
    let lessonsCompleted = 0;
    for (const p of mem.progress.values()) {
      if (p.userId === u.id) {
        starsEarned += p.stars;
        lessonsCompleted += 1;
      }
    }
    const st = mem.streaks.get(u.id);
    out.push({
      id: u.id,
      name: u.name,
      username: u.username,
      email: u.email,
      avatar: u.avatar,
      grade: u.grade,
      role: u.role,
      parentId: u.parentId,
      placementWorld: u.placementWorld,
      starsEarned,
      lessonsCompleted,
      streakDays: st?.current ?? 0,
      freezesLeft: st?.freezes ?? 0,
      lastActiveDate: st?.lastActiveDate ?? null,
      createdAt: u.createdAt,
    });
  }
  return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function adminChangeUserPassword(
  adminId: string,
  targetUserId: string,
  newPassword: string,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    const { data: target } = await db
      .from("profiles")
      .select("id")
      .eq("id", targetUserId)
      .maybeSingle();

    if (!target) {
      return { ok: false, status: 404, error: "User not found." };
    }

    const { error } = await db.auth.admin.updateUserById(targetUserId, {
      password: newPassword,
    });
    if (error) {
      return {
        ok: false,
        status: 400,
        error: error.message || "Could not update password.",
      };
    }

    await writeAuditLog(
      adminId,
      "admin",
      "admin_password_changed",
      "profile",
      targetUserId,
    );
    return { ok: true };
  }

  const mem = getMemoryStore();
  const target = mem.users.get(targetUserId);
  if (!target) {
    return { ok: false, status: 404, error: "User not found." };
  }
  target.passwordHash = hashPassword(newPassword);
  mem.logAudit(
    adminId,
    "admin",
    "admin_password_changed",
    "profile",
    targetUserId,
  );
  return { ok: true };
}

export async function adminDeleteUser(
  adminId: string,
  targetUserId: string,
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  if (adminId === targetUserId) {
    return {
      ok: false,
      status: 400,
      error: "You cannot delete your own admin account.",
    };
  }

  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    const { data: target } = await db
      .from("profiles")
      .select("id")
      .eq("id", targetUserId)
      .maybeSingle();

    if (!target) {
      return { ok: false, status: 404, error: "User not found." };
    }

    const { error } = await db.auth.admin.deleteUser(targetUserId);
    if (error) {
      return {
        ok: false,
        status: 500,
        error: error.message || "Could not delete user from auth database.",
      };
    }

    await db.from("profiles").delete().eq("id", targetUserId);
    await writeAuditLog(
      adminId,
      "admin",
      "admin_user_deleted",
      "profile",
      targetUserId,
    );
    return { ok: true };
  }

  const mem = getMemoryStore();
  const target = mem.users.get(targetUserId);
  if (!target) {
    return { ok: false, status: 404, error: "User not found." };
  }
  mem.users.delete(targetUserId);
  mem.userIdByEmail.delete(target.email);
  mem.userIdByUsername.delete(target.username);
  mem.streaks.delete(targetUserId);
  for (const [k, v] of mem.progress.entries()) {
    if (v.userId === targetUserId) mem.progress.delete(k);
  }
  mem.logAudit(
    adminId,
    "admin",
    "admin_user_deleted",
    "profile",
    targetUserId,
  );
  return { ok: true };
}

export async function adminGetAuditLogs(): Promise<AuditLogEntry[]> {
  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    const { data } = await db
      .from("audit_log")
      .select("id, actor_id, actor_role, action, target_type, target_id, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    return (data ?? []).map((r) => ({
      id: r.id,
      actorId: r.actor_id,
      actorRole: r.actor_role,
      action: r.action,
      targetType: r.target_type,
      targetId: r.target_id,
      createdAt: r.created_at,
    }));
  }

  return [...getMemoryStore().auditLogs].reverse().slice(0, 100);
}
