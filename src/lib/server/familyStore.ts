import crypto from "node:crypto";
import {
  OTP_EXPIRY_MS,
  OTP_MAX_PER_WINDOW,
  OTP_RATE_WINDOW_MS,
  OTP_RESEND_COOLDOWN_MS,
  PIN_LOCKOUT_MS,
  PIN_MAX_FAILED_ATTEMPTS,
  PRIVACY_NOTICE_VERSION,
  generateSixDigitOtp,
  hashPicturePin,
  verifyPicturePin,
} from "./security";

export interface ParentRecord {
  id: string;
  email: string;
  role: "parent" | "admin";
  createdAt: string;
}

export interface ChildProfileRecord {
  id: string;
  parentId: string;
  nickname: string;
  avatar: string;
  grade: number;
  pinHash: string;
  pinFailedAttempts: number;
  pinLockedUntil: number | null;
  timezone: string;
  createdAt: string;
}

export interface PublicChildProfile {
  id: string;
  nickname: string;
  avatar: string;
  grade: number;
  timezone: string;
  isLocked: boolean;
  lockedUntil: number | null;
  starsEarned: number;
  lessonsCompleted: number;
  streakDays: number;
  freezesLeft: number;
}

export interface ConsentRecord {
  id: string;
  parentId: string;
  childId: string | null;
  noticeVersion: string;
  method: string;
  givenAt: string;
  withdrawnAt: string | null;
}

export interface ProgressRecord {
  childId: string;
  exerciseId: string;
  stars: 0 | 1 | 2 | 3;
  completedAt: string;
}

export interface StreakRecord {
  childId: string;
  current: number;
  longest: number;
  lastActiveDate: string | null;
  freezes: number;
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

interface OtpChallenge {
  email: string;
  code: string;
  expiresAt: number;
  attempts: number;
}

export class FamilySecurityStore {
  private parents = new Map<string, ParentRecord>();
  private parentByEmail = new Map<string, string>();
  private children = new Map<string, ChildProfileRecord>();
  private consents = new Map<string, ConsentRecord>();
  private progress = new Map<string, ProgressRecord>(); // `${childId}:${exerciseId}`
  private streaks = new Map<string, StreakRecord>();
  private rewards = new Map<string, { childId: string; rewardId: string; earnedAt: string }>();
  private auditLogs: AuditLogEntry[] = [];
  private otpChallenges = new Map<string, OtpChallenge>();
  private otpSendTimestamps = new Map<string, number[]>(); // keyed by email or ip

  constructor() {
    this.seedDemoFamily();
  }

  private seedDemoFamily() {
    const parentId = "demo-parent-001";
    const email = "parent@pylo.local";
    this.parents.set(parentId, {
      id: parentId,
      email,
      role: "parent",
      createdAt: new Date().toISOString(),
    });
    this.parentByEmail.set(email, parentId);
    this.consents.set("demo-consent-001", {
      id: "demo-consent-001",
      parentId,
      childId: null,
      noticeVersion: PRIVACY_NOTICE_VERSION,
      method: "email-otp-checkbox",
      givenAt: new Date().toISOString(),
      withdrawnAt: null,
    });

    const aminaId = "demo-child-amina";
    this.children.set(aminaId, {
      id: aminaId,
      parentId,
      nickname: "Amina",
      avatar: "snow-leopard",
      grade: 5,
      pinHash: hashPicturePin(["cat", "star", "mango", "robot"]),
      pinFailedAttempts: 0,
      pinLockedUntil: null,
      timezone: "Asia/Karachi",
      createdAt: new Date().toISOString(),
    });
    this.streaks.set(aminaId, {
      childId: aminaId,
      current: 4,
      longest: 6,
      lastActiveDate: new Date().toISOString().slice(0, 10),
      freezes: 1,
    });
    this.progress.set(`${aminaId}:w01-l01`, {
      childId: aminaId,
      exerciseId: "w01-l01",
      stars: 3,
      completedAt: new Date().toISOString(),
    });
  }

  private logAudit(
    actorId: string | null,
    actorRole: string,
    action: string,
    targetType: string,
    targetId: string | null,
  ) {
    // Strictly NO PII (no emails, nicknames, or source code)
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

  requestOtp(
    rawEmail: string,
    ip: string,
    now = Date.now(),
  ):
    | { ok: true; devCode: string; cooldownSeconds: number }
    | { ok: false; status: 429; error: string; retryAfterSeconds: number } {
    const email = rawEmail.trim().toLowerCase();

    for (const key of [`email:${email}`, `ip:${ip}`]) {
      const history = (this.otpSendTimestamps.get(key) ?? []).filter(
        (ts) => now - ts < OTP_RATE_WINDOW_MS,
      );
      if (history.length > 0) {
        const last = history[history.length - 1];
        const elapsed = now - last;
        if (key.startsWith("email:") && elapsed < OTP_RESEND_COOLDOWN_MS) {
          const wait = Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
          return {
            ok: false,
            status: 429,
            error: `Please wait ${wait}s before requesting another code.`,
            retryAfterSeconds: wait,
          };
        }
      }
      if (history.length >= OTP_MAX_PER_WINDOW) {
        const oldest = history[0];
        const wait = Math.ceil((OTP_RATE_WINDOW_MS - (now - oldest)) / 1000);
        return {
          ok: false,
          status: 429,
          error: "Too many code requests. Please try again later.",
          retryAfterSeconds: Math.max(1, wait),
        };
      }
      history.push(now);
      this.otpSendTimestamps.set(key, history);
    }

    const code = generateSixDigitOtp();
    this.otpChallenges.set(email, {
      email,
      code,
      expiresAt: now + OTP_EXPIRY_MS,
      attempts: 0,
    });
    this.logAudit(null, "anonymous", "otp_requested", "auth", null);
    return { ok: true, devCode: code, cooldownSeconds: 60 };
  }

  verifyOtp(
    rawEmail: string,
    token: string,
    now = Date.now(),
  ): { ok: true; parent: ParentRecord } | { ok: false; error: string } {
    const email = rawEmail.trim().toLowerCase();
    const challenge = this.otpChallenges.get(email);
    if (!challenge) {
      return { ok: false, error: "Invalid or expired 6-digit code." };
    }
    if (challenge.expiresAt <= now) {
      this.otpChallenges.delete(email);
      return { ok: false, error: "That 6-digit code has expired. Please request a new one." };
    }
    challenge.attempts += 1;
    if (challenge.attempts > 5) {
      this.otpChallenges.delete(email);
      return { ok: false, error: "Too many wrong attempts. Please request a new code." };
    }
    if (challenge.code !== token.trim()) {
      return { ok: false, error: "Invalid or expired 6-digit code." };
    }

    this.otpChallenges.delete(email);
    const parent = this.ensureParent(email);
    this.logAudit(parent.id, parent.role, "otp_verified", "parent", parent.id);
    return { ok: true, parent };
  }

  ensureParent(rawEmail: string): ParentRecord {
    const email = rawEmail.trim().toLowerCase();
    const existingId = this.parentByEmail.get(email);
    if (existingId) {
      return this.parents.get(existingId)!;
    }
    const adminEmails = (process.env.PYLO_ADMIN_EMAILS || "admin@pylo.local")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const id = crypto.randomUUID();
    const record: ParentRecord = {
      id,
      email,
      role: adminEmails.includes(email) ? "admin" : "parent",
      createdAt: new Date().toISOString(),
    };
    this.parents.set(id, record);
    this.parentByEmail.set(email, id);
    return record;
  }

  hasActiveConsent(parentId: string): boolean {
    for (const c of this.consents.values()) {
      if (c.parentId === parentId && c.withdrawnAt === null) {
        return true;
      }
    }
    return false;
  }

  recordConsent(
    parentId: string,
    method: string,
    noticeVersion = PRIVACY_NOTICE_VERSION,
  ): ConsentRecord {
    const id = crypto.randomUUID();
    const rec: ConsentRecord = {
      id,
      parentId,
      childId: null,
      noticeVersion,
      method,
      givenAt: new Date().toISOString(),
      withdrawnAt: null,
    };
    this.consents.set(id, rec);
    this.logAudit(parentId, "parent", "consent_given", "consent", id);
    return rec;
  }

  private toPublicChild(
    child: ChildProfileRecord,
    now = Date.now(),
  ): PublicChildProfile {
    let starsEarned = 0;
    let lessonsCompleted = 0;
    for (const prog of this.progress.values()) {
      if (prog.childId === child.id && prog.stars > 0) {
        starsEarned += prog.stars;
        lessonsCompleted += 1;
      }
    }
    const streak = this.streaks.get(child.id);
    const isLocked = Boolean(child.pinLockedUntil && child.pinLockedUntil > now);
    // Notice: pinHash is NEVER included in public payloads!
    return {
      id: child.id,
      nickname: child.nickname,
      avatar: child.avatar,
      grade: child.grade,
      timezone: child.timezone,
      isLocked,
      lockedUntil: isLocked ? child.pinLockedUntil : null,
      starsEarned,
      lessonsCompleted,
      streakDays: streak?.current ?? 0,
      freezesLeft: streak?.freezes ?? 1,
    };
  }

  listChildrenForParent(parentId: string, now = Date.now()): PublicChildProfile[] {
    const out: PublicChildProfile[] = [];
    for (const child of this.children.values()) {
      if (child.parentId === parentId) {
        out.push(this.toPublicChild(child, now));
      }
    }
    return out;
  }

  createChild(
    parentId: string,
    input: {
      nickname: string;
      avatar: string;
      grade: number;
      pin: string[];
      timezone?: string;
    },
  ): { ok: true; child: PublicChildProfile } | { ok: false; status: number; error: string } {
    if (!this.hasActiveConsent(parentId)) {
      return {
        ok: false,
        status: 403,
        error: "Verifiable parental consent is required before adding a child profile.",
      };
    }

    const existingCount = this.listChildrenForParent(parentId).length;
    if (existingCount >= 5) {
      return {
        ok: false,
        status: 400,
        error: "Home accounts can hold up to 5 child profiles.",
      };
    }

    const id = crypto.randomUUID();
    const record: ChildProfileRecord = {
      id,
      parentId,
      nickname: input.nickname.trim(),
      avatar: input.avatar,
      grade: input.grade,
      pinHash: hashPicturePin(input.pin),
      pinFailedAttempts: 0,
      pinLockedUntil: null,
      timezone: input.timezone || "Asia/Karachi",
      createdAt: new Date().toISOString(),
    };
    this.children.set(id, record);
    this.streaks.set(id, {
      childId: id,
      current: 0,
      longest: 0,
      lastActiveDate: null,
      freezes: 1,
    });
    this.logAudit(parentId, "parent", "child_created", "child_profile", id);
    return { ok: true, child: this.toPublicChild(record) };
  }

  verifyChildPin(
    parentId: string,
    childId: string,
    pin: string[],
    now = Date.now(),
  ):
    | { ok: true; child: PublicChildProfile }
    | { ok: false; status: number; error: string; lockedUntil?: number } {
    const child = this.children.get(childId);
    // Strict family isolation: never reveal another family's child ID
    if (!child || child.parentId !== parentId) {
      return { ok: false, status: 404, error: "Child profile not found." };
    }

    if (child.pinLockedUntil && child.pinLockedUntil > now) {
      const mins = Math.ceil((child.pinLockedUntil - now) / 60000);
      return {
        ok: false,
        status: 423,
        error: `Too many wrong picture PIN tries. Please wait ${mins} minute(s) or ask a parent.`,
        lockedUntil: child.pinLockedUntil,
      };
    }

    const valid = verifyPicturePin(pin, child.pinHash);
    if (!valid) {
      child.pinFailedAttempts += 1;
      if (child.pinFailedAttempts >= PIN_MAX_FAILED_ATTEMPTS) {
        child.pinLockedUntil = now + PIN_LOCKOUT_MS;
        this.logAudit(parentId, "child", "pin_locked", "child_profile", childId);
        return {
          ok: false,
          status: 423,
          error: "Too many wrong picture PIN tries. Locked for 15 minutes.",
          lockedUntil: child.pinLockedUntil,
        };
      }
      const remaining = PIN_MAX_FAILED_ATTEMPTS - child.pinFailedAttempts;
      return {
        ok: false,
        status: 401,
        error: `That picture PIN didn't match. ${remaining} ${remaining === 1 ? "try" : "tries"} left.`,
      };
    }

    child.pinFailedAttempts = 0;
    child.pinLockedUntil = null;
    return { ok: true, child: this.toPublicChild(child, now) };
  }

  recordProgress(
    parentId: string,
    childId: string,
    exerciseId: string,
    stars: 0 | 1 | 2 | 3,
  ): { ok: true } | { ok: false; status: number; error: string } {
    const child = this.children.get(childId);
    if (!child || child.parentId !== parentId) {
      return { ok: false, status: 404, error: "Child profile not found." };
    }
    const key = `${childId}:${exerciseId}`;
    const existing = this.progress.get(key);
    const bestStars = Math.max(existing?.stars ?? 0, stars) as 0 | 1 | 2 | 3;
    this.progress.set(key, {
      childId,
      exerciseId,
      stars: bestStars,
      completedAt: new Date().toISOString(),
    });
    return { ok: true };
  }

  exportFamilyData(parentId: string) {
    const parent = this.parents.get(parentId);
    if (!parent) return null;
    const children = this.listChildrenForParent(parentId);
    const childIds = new Set(children.map((c) => c.id));
    const consents = Array.from(this.consents.values()).filter(
      (c) => c.parentId === parentId,
    );
    const progress = Array.from(this.progress.values()).filter((p) =>
      childIds.has(p.childId),
    );
    const streaks = Array.from(this.streaks.values()).filter((s) =>
      childIds.has(s.childId),
    );
    const rewards = Array.from(this.rewards.values()).filter((r) =>
      childIds.has(r.childId),
    );
    this.logAudit(parentId, parent.role, "family_exported", "parent", parentId);
    return {
      exportedAt: new Date().toISOString(),
      privacyNoticeVersion: PRIVACY_NOTICE_VERSION,
      note: "Pylo stores only learning outcomes — never child source code.",
      parent: { id: parent.id, email: parent.email, createdAt: parent.createdAt },
      consents,
      children,
      progress,
      streaks,
      rewards,
    };
  }

  deleteChild(
    parentId: string,
    childId: string,
  ): { ok: true } | { ok: false; status: number; error: string } {
    const child = this.children.get(childId);
    if (!child || child.parentId !== parentId) {
      return { ok: false, status: 404, error: "Child profile not found." };
    }

    // Cascading delete across every child-linked table
    this.children.delete(childId);
    this.streaks.delete(childId);
    for (const [k, v] of this.progress.entries()) {
      if (v.childId === childId) this.progress.delete(k);
    }
    for (const [k, v] of this.rewards.entries()) {
      if (v.childId === childId) this.rewards.delete(k);
    }
    for (const [k, v] of this.consents.entries()) {
      if (v.childId === childId) this.consents.delete(k);
    }
    this.logAudit(parentId, "parent", "child_deleted", "child_profile", childId);
    return { ok: true };
  }

  getAuditLogsForAdmin(parentId: string): AuditLogEntry[] | null {
    const parent = this.parents.get(parentId);
    if (!parent || parent.role !== "admin") return null;
    return [...this.auditLogs].reverse();
  }

  // Test-only inspection helper (never exposed via API)
  _getRawChildForTest(childId: string): ChildProfileRecord | undefined {
    return this.children.get(childId);
  }
}

const globalForStore = globalThis as unknown as {
  __pyloFamilyStore?: FamilySecurityStore;
};

export function getFamilyStore(): FamilySecurityStore {
  if (!globalForStore.__pyloFamilyStore) {
    globalForStore.__pyloFamilyStore = new FamilySecurityStore();
  }
  return globalForStore.__pyloFamilyStore;
}
