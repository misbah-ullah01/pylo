import { NextResponse } from "next/server";
import { getServerSession } from "./session";
import { isSameOriginRequest } from "./security";
import { getUserById } from "./userRepository";

/**
 * Strict server-side guard for Parent Control Panel routes.
 * Allows ONLY verified 'parent' or 'admin' accounts — NEVER 'student' (child) accounts!
 */
export async function requireParent(req: Request) {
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
  if (!session || (session.role !== "parent" && session.role !== "admin")) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Forbidden: Parent account required." },
        { status: 403 },
      ),
    };
  }

  const liveUser = await getUserById(session.userId);
  if (!liveUser || (liveUser.role !== "parent" && liveUser.role !== "admin")) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Forbidden: Parent verification failed." },
        { status: 403 },
      ),
    };
  }

  return { ok: true as const, session, parentUser: liveUser };
}
