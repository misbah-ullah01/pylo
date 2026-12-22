import crypto from "node:crypto";
import { LESSONS_BY_ID, isLessonUnlocked } from "@/data/curriculum";
import {
  AUTH_MAX_FAILED_LOGINS,
  AUTH_RATE_WINDOW_MS,
  hashPassword,
  isAdminEmail,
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
  email: string;
  avatar: string;
  grade: number;
  role: "student" | "admin";
  timezone: string;
  createdAt: string;
}

export interface UserLearningState {
  id: string;
  name: string;
  email: string;
  avatar: string;
  grade: number;
  role: "student" | "admin";
  completed: Record<string, 1 | 2 | 3>;
  starsEarned: number;
  lessonsCompleted: number;
  streakDays: number;
  freezesLeft: number;
  lastActiveDate: string | null;
}

export interface AdminUserSummary {
  id: string;
  name: string;
  email: string;
  avatar: string;
  grade: number;
  role: "student" | "admin";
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

// ============================================================================
// In-Memory Fallback Store (used when SUPABASE_SERVICE_ROLE_KEY is not set)
// ============================================================================
class MemoryUserStore {
  users = new Map<string, InMemoryUser>();
  userIdByEmail = new Map<string, string>();
  progress = new Map<string, { userId: string; exerciseId: string; stars: 1 | 2 | 3; completedAt: string }>();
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
  __pyloUserStore?: MemoryUserStore;
};

function getMemoryStore(): MemoryUserStore {
  if (!globalForUserStore.__pyloUserStore) {
    globalForUserStore.__pyloUserStore = new MemoryUserStore();
  }
  return globalForUserStore.__pyloUserStore;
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

// ============================================================================
// Public Auth & Profile Operations
// ============================================================================

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  avatar: string;
  grade: number;
  timezone?: string;
}): Promise<
  | { ok: true; user: UserProfile }
  | { ok: false; status: number; error: string }
> {
  const email = input.email.trim().toLowerCase();
  const name = input.name.trim();
  const role: "student" | "admin" = isAdminEmail(email) ? "admin" : "student";
  const timezone = input.timezone || "Asia/Karachi";

  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();

    // Create user in Supabase Auth (immediately confirmed so student can log in right away)
    const { data: createdAuth, error: authErr } = await db.auth.admin.createUser({
      email,
      password: input.password,
      email_confirm: true,
      user_metadata: { name, avatar: input.avatar, grade: input.grade },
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
        email,
        avatar: input.avatar,
        grade: input.grade,
        role,
        timezone,
      })
      .select("id, name, email, avatar, grade, role, timezone, created_at")
      .single();

    if (profErr || !profile) {
      // Roll back auth user if profile creation fails
      await db.auth.admin.deleteUser(userId);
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

    await writeAuditLog(userId, role, "user_registered", "profile", userId);

    return {
      ok: true,
      user: {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        avatar: profile.avatar,
        grade: profile.grade,
        role: profile.role as "student" | "admin",
        timezone: profile.timezone,
        createdAt: profile.created_at,
      },
    };
  }

  // Local dev / test fallback when SUPABASE_SERVICE_ROLE_KEY is not configured
  const mem = getMemoryStore();
  if (mem.userIdByEmail.has(email)) {
    return {
      ok: false,
      status: 409,
      error: "An account with this email already exists. Please sign in instead.",
    };
  }

  const id = crypto.randomUUID();
  const record: InMemoryUser = {
    id,
    name,
    email,
    avatar: input.avatar,
    grade: input.grade,
    role,
    timezone,
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  mem.users.set(id, record);
  mem.userIdByEmail.set(email, id);
  mem.streaks.set(id, { current: 0, longest: 0, lastActiveDate: null, freezes: 0 });
  mem.logAudit(id, role, "user_registered", "profile", id);

  return {
    ok: true,
    user: {
      id: record.id,
      name: record.name,
      email: record.email,
      avatar: record.avatar,
      grade: record.grade,
      role: record.role,
      timezone: record.timezone,
      createdAt: record.createdAt,
    },
  };
}

export async function loginUser(
  rawEmail: string,
  password: string,
  ip: string,
): Promise<
  | { ok: true; user: UserProfile }
  | { ok: false; status: number; error: string }
> {
  const email = rawEmail.trim().toLowerCase();
  const mem = getMemoryStore();
  const emailKey = `email:${email}`;
  const ipKey = `ip:${ip}`;

  if (!mem.checkLoginRateLimit(emailKey) || !mem.checkLoginRateLimit(ipKey)) {
    return {
      ok: false,
      status: 429,
      error: "Too many failed sign-in attempts. Please wait 15 minutes and try again.",
    };
  }

  if (isSupabaseServiceConfigured()) {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error || !data.user) {
      mem.recordFailedLogin(emailKey);
      mem.recordFailedLogin(ipKey);
      return {
        ok: false,
        status: 401,
        error: "Invalid email or password.",
      };
    }

    mem.clearFailedLogins(emailKey);
    const userId = data.user.id;
    const role: "student" | "admin" = isAdminEmail(email) ? "admin" : "student";
    const meta = (data.user.user_metadata ?? {}) as {
      name?: string;
      avatar?: string;
      grade?: number;
    };

    if (isSupabaseServiceConfigured()) {
      const db = createSupabaseServiceClient();
      const { data: existing } = await db
        .from("profiles")
        .select("id, name, email, avatar, grade, role, timezone, created_at")
        .eq("id", userId)
        .maybeSingle();

      if (existing) {
        if (role === "admin" && existing.role !== "admin") {
          await db.from("profiles").update({ role: "admin" }).eq("id", userId);
          existing.role = "admin";
        }
        await writeAuditLog(userId, existing.role, "user_logged_in", "profile", userId);
        return {
          ok: true,
          user: {
            id: existing.id,
            name: existing.name,
            email: existing.email,
            avatar: existing.avatar,
            grade: existing.grade,
            role: existing.role as "student" | "admin",
            timezone: existing.timezone,
            createdAt: existing.created_at,
          },
        };
      }

      // Auto-provision profile row if user existed in auth.users before migration
      const { data: inserted } = await db
        .from("profiles")
        .insert({
          id: userId,
          name: meta.name || email.split("@")[0] || "Explorer",
          email,
          avatar: meta.avatar || "snow-leopard",
          grade: typeof meta.grade === "number" ? meta.grade : 5,
          role,
          timezone: "Asia/Karachi",
        })
        .select("id, name, email, avatar, grade, role, timezone, created_at")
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
            email: inserted.email,
            avatar: inserted.avatar,
            grade: inserted.grade,
            role: inserted.role as "student" | "admin",
            timezone: inserted.timezone,
            createdAt: inserted.created_at,
          },
        };
      }
    }

    const fallbackUser: UserProfile = {
      id: userId,
      name: meta.name || email.split("@")[0] || "Explorer",
      email,
      avatar: meta.avatar || "snow-leopard",
      grade: typeof meta.grade === "number" ? meta.grade : 5,
      role,
      timezone: "Asia/Karachi",
      createdAt: data.user.created_at,
    };
    return { ok: true, user: fallbackUser };
  }

  // Local memory mode
  const existingId = mem.userIdByEmail.get(email);
  const existing = existingId ? mem.users.get(existingId) : undefined;
  if (!existing || !verifyPasswordHash(password, existing.passwordHash)) {
    mem.recordFailedLogin(emailKey);
    mem.recordFailedLogin(ipKey);
    return {
      ok: false,
      status: 401,
      error: "Invalid email or password.",
    };
  }

  mem.clearFailedLogins(emailKey);
  mem.logAudit(existing.id, existing.role, "user_logged_in", "profile", existing.id);
  return {
    ok: true,
    user: {
      id: existing.id,
      name: existing.name,
      email: existing.email,
      avatar: existing.avatar,
      grade: existing.grade,
      role: existing.role,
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
      .select("id, name, email, avatar, grade, role, timezone, created_at")
      .eq("id", userId)
      .maybeSingle();
    if (!data) return null;
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      avatar: data.avatar,
      grade: data.grade,
      role: data.role as "student" | "admin",
      timezone: data.timezone,
      createdAt: data.created_at,
    };
  }

  const u = getMemoryStore().users.get(userId);
  if (!u) return null;
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatar: u.avatar,
    grade: u.grade,
    role: u.role,
    timezone: u.timezone,
    createdAt: u.createdAt,
  };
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
      email: user.email,
      avatar: user.avatar,
      grade: user.grade,
      role: user.role,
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
    email: user.email,
    avatar: user.avatar,
    grade: user.grade,
    role: user.role,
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

  if (currState.role !== "admin" && !isLessonUnlocked(lessonId, currState.completed)) {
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
      content_version: "v1.0.0",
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
// Admin Operations (STRICTLY gated by server-side admin verification!)
// ============================================================================

export async function adminListAllUsers(): Promise<AdminUserSummary[]> {
  if (isSupabaseServiceConfigured()) {
    const db = createSupabaseServiceClient();
    const [{ data: profiles }, { data: progRows }, { data: streakRows }] =
      await Promise.all([
        db
          .from("profiles")
          .select("id, name, email, avatar, grade, role, created_at")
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
        email: p.email,
        avatar: p.avatar,
        grade: p.grade,
        role: p.role as "student" | "admin",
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
      email: u.email,
      avatar: u.avatar,
      grade: u.grade,
      role: u.role,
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
      .select("id, role")
      .eq("id", targetUserId)
      .maybeSingle();

    if (!target) {
      return { ok: false, status: 404, error: "User not found." };
    }

    // Deleting from auth.users cascades to public.profiles, progress, streaks, attempts, rewards!
    const { error } = await db.auth.admin.deleteUser(targetUserId);
    if (error) {
      return {
        ok: false,
        status: 500,
        error: error.message || "Could not delete user from auth database.",
      };
    }

    // Belt-and-suspenders cleanup in case profile wasn't cascaded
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
