import crypto from "node:crypto";

export const PRIVACY_NOTICE_VERSION = "2026-12-v1";
export const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes max
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
export const OTP_RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const OTP_MAX_PER_WINDOW = 5; // per email
export const OTP_MAX_PER_IP_WINDOW = 25; // shared Wi-Fi / dev-friendly IP cap
export const PIN_MAX_FAILED_ATTEMPTS = 5;
export const PIN_LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

export const VALID_AVATAR_IDS = new Set<string>([
  "snow-leopard",
  "markhor",
  "falcon",
  "panda",
  "robot",
  "astronaut",
]);

export const FOUR_DIGIT_PIN_REGEX = /^\d{4}$/;

function getSessionSecret(): string {
  return (
    process.env.PYLO_SESSION_SECRET ||
    "pylo-local-dev-only-session-secret-change-in-prod"
  );
}

/**
 * Hash a 4-digit child PIN using salted scrypt (never stored in plaintext).
 */
export function hashChildPin(pin: string): string {
  if (!FOUR_DIGIT_PIN_REGEX.test(pin)) {
    throw new Error("Child PIN must be exactly 4 digits.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(pin, salt, 32).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyChildPinHash(pin: string, storedHash: string): boolean {
  if (!FOUR_DIGIT_PIN_REGEX.test(pin)) return false;
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  const derived = crypto.scryptSync(pin, salt, 32);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export interface SessionPayload {
  parentId: string;
  email: string;
  role: "parent" | "admin";
  mfaVerified?: boolean;
  activeChildId?: string | null;
  /**
   * True when the parent has just verified email OTP.
   * Set to FALSE the moment a child unlocks their profile, so a child CANNOT
   * enter /parent, export data, or create/delete profiles without parent re-auth!
   */
  parentGateUnlocked: boolean;
  reauthenticatedAt: number;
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
    if (!parsed.parentId || !parsed.email) return null;
    // Backwards-compatible default for pre-gate cookies: unlocked only when no child is active
    if (typeof parsed.parentGateUnlocked !== "boolean") {
      parsed.parentGateUnlocked = !parsed.activeChildId;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function generateSixDigitOtp(): string {
  const num = crypto.randomInt(0, 1_000_000);
  return num.toString().padStart(6, "0");
}

export async function verifyCaptchaToken(token: string): Promise<boolean> {
  if (!token || token.trim().length === 0) return false;
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return token === "pylo-human-verified";
  }
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token }),
      },
    );
    const json = (await res.json()) as { success?: boolean };
    return Boolean(json.success);
  } catch {
    return false;
  }
}
