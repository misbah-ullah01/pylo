import crypto from "node:crypto";

export const PRIVACY_NOTICE_VERSION = "2026-12-v2";
export const AUTH_RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const AUTH_MAX_FAILED_LOGINS = 10;

export const VALID_AVATAR_IDS = new Set<string>([
  "snow-leopard",
  "markhor",
  "falcon",
  "panda",
  "robot",
  "astronaut",
]);

export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,24}$/;

export type UserRole = "student" | "parent" | "admin";

function getSessionSecret(): string {
  return (
    process.env.PYLO_SESSION_SECRET ||
    "pylo-local-dev-only-session-secret-change-in-prod"
  );
}

export function getAdminEmails(): Set<string> {
  return new Set(
    (process.env.PYLO_ADMIN_EMAILS || "misbahu094@gmail.com")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isAdminEmail(email: string): boolean {
  return getAdminEmails().has(email.trim().toLowerCase());
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function hashPassword(password: string): string {
  if (password.length < 8 || password.length > 128) {
    throw new Error("Password must be between 8 and 128 characters.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasswordHash(
  password: string,
  storedHash: string,
): boolean {
  if (!password || !storedHash) return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export interface SessionPayload {
  userId: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  avatar: string;
  grade: number;
  placementWorld: number;
  exp: number;
}

export function signSessionToken(payload: SessionPayload): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined | null,
  now = Date.now(),
): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [data, sig] = token.split(".");
  if (!data || !sig) return null;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(data, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (typeof parsed.exp !== "number" || parsed.exp <= now) return null;
    if (!parsed.userId || !parsed.email || !parsed.role) return null;
    return {
      ...parsed,
      username: parsed.username || parsed.email.split("@")[0] || "learner",
      placementWorld: parsed.placementWorld || 1,
    };
  } catch {
    return null;
  }
}

export function isSameOriginRequest(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!host) return false;
  try {
    const originHost = new URL(origin).host;
    return originHost.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}
