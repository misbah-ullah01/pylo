import { NextResponse } from "next/server";
import { clearSessionCookie, getServerSession } from "@/lib/server/session";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/server/supabase";
import { getUserById } from "@/lib/server/userRepository";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  const liveUser = await getUserById(session.userId);
  if (!liveUser) {
    // Account was deleted (e.g., by admin) — clear stale session cookie
    const res = NextResponse.json({ authenticated: false, user: null });
    clearSessionCookie(res);
    return res;
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: liveUser.id,
      name: liveUser.name,
      email: liveUser.email,
      avatar: liveUser.avatar,
      grade: liveUser.grade,
      role: liveUser.role,
    },
  });
}

export async function DELETE() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore Supabase signOut errors if cookie is already cleared
    }
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
