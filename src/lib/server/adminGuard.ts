import { NextResponse } from "next/server";
import { getServerSession } from "./session";
import { isAdminEmail, isSameOriginRequest } from "./security";
import { getUserById } from "./userRepository";

/**
 * Strict, non-exploitable server-side admin guard.
 * Verifies:
 * 1. Valid HMAC-signed HttpOnly session cookie
 * 2. Session role === "admin" AND email is in PYLO_ADMIN_EMAILS (misbahu094@gmail.com)
 * 3. Live database profile row confirms role === "admin"
 * 4. Same-origin check on mutating HTTP methods (POST / PATCH / DELETE)
 */
export async function requireAdmin(req: Request) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    if (!isSameOriginRequest(req)) {
      return {
        ok: false as const,
        response: NextResponse.json(
          { error: "Cross-origin request blocked." },
          { status: 403 },
        ),
      };
    }
  }

  const session = await getServerSession();
  if (!session || session.role !== "admin" || !isAdminEmail(session.email)) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Forbidden: Admin access required." },
        { status: 403 },
      ),
    };
  }

  const liveUser = await getUserById(session.userId);
  if (!liveUser || liveUser.role !== "admin" || !isAdminEmail(liveUser.email)) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Forbidden: Admin verification failed." },
        { status: 403 },
      ),
    };
  }

  return { ok: true as const, session, adminUser: liveUser };
}
