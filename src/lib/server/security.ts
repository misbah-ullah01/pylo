import crypto from "node:crypto";

export const PRIVACY_NOTICE_VERSION = "2026-12-v1";
export const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes max
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
export const OTP_RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const OTP_MAX_PER_WINDOW = 5;
export const PIN_MAX_FAILED_ATTEMPTS = 5;
export const PIN_LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

export const PICTURE_PIN_SYMBOLS = [
  { id: "cat", emoji: "🐱", label: "Cat" },
  { id: "rocket", emoji: "🚀", label: "Rocket" },
  { id: "mango", emoji: "🥭", label: "Mango" },
  { id: "cricket", emoji: "🏏", label: "Cricket" },
  { id: "robot", emoji: "🤖", label: "Robot" },
  { id: "star", emoji: "🌟", label: "Star" },
  { id: "turtle", emoji: "🐢", label: "Turtle" },
  { id: "guitar", emoji: "🎸", label: "Guitar" },
] as const;

export const PRESET_AVATARS = [
  { id: "snow-leopard", emoji: "🐆", label: "Snow Leopard" },
  { id: "markhor", emoji: "🐐", label: "Markhor" },
  { id: "falcon", emoji: "🦅", label: "Falcon" },
  { id: "panda", emoji: "🐼", label: "Panda" },
  { id: "robot", emoji: "🤖", label: "Robo-Pip" },
  { id: "astronaut", emoji: "🧑‍🚀", label: "Explorer" },
] as const;

export const VALID_PIN_IDS = new Set<string>(
  PICTURE_PIN_SYMBOLS.map((s) => s.id),
);
export const VALID_AVATAR_IDS = new Set<string>(
  PRESET_AVATARS.map((a) => a.id),
);

function getSessionSecret(): string {
  return (
    process.env.PYLO_SESSION_SECRET ||
    "pylo-local-dev-only-session-secret-change-in-prod"
  );
}

/**
 * Hash a 4-picture PIN using salted scrypt (never stored in plaintext).
 */
export function hashPicturePin(pin: string[]): string {
  if (pin.length !== 4 || !pin.every((p) => VALID_PIN_IDS.has(p))) {
    throw new Error("Picture PIN must contain exactly 4 valid picture IDs.");
  }
  const salt = crypto.randomBytes(16).toString("hex");
  const normalized = pin.join(":");
  const derived = crypto.scryptSync(normalized, salt, 32).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPicturePin(pin: string[], storedHash: string): boolean {
  if (pin.length !== 4 || !pin.every((p) => VALID_PIN_IDS.has(p))) {
    return false;
  }
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  const derived = crypto.scryptSync(pin.join(":"), salt, 32);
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
    // Local dev/test mode without external Turnstile key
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
