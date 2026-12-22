import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import {
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from "./security";

export const SESSION_COOKIE_NAME = "pylo_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export async function getServerSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(raw);
}

export function attachSessionCookie(
  res: NextResponse,
  payload: Omit<SessionPayload, "exp">,
): void {
  const token = signSessionToken({
    ...payload,
    exp: Date.now() + SESSION_DURATION_MS,
  });
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(SESSION_DURATION_MS / 1000),
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
