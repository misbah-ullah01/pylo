import { NextResponse } from "next/server";
import { getNextLessonId } from "@/data/curriculum";
import { clearSessionCookie, getServerSession } from "@/lib/server/session";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/server/supabase";
import { getUserLearningState } from "@/lib/server/userRepository";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      nextLessonId: "w01-l01",
    });
  }

  const state = await getUserLearningState(session.userId);
  if (!state) {
    const res = NextResponse.json({
      authenticated: false,
      user: null,
      nextLessonId: "w01-l01",
    });
    clearSessionCookie(res);
    return res;
  }

  const nextLessonId = getNextLessonId(state.completed, state.placementWorld);

  return NextResponse.json({
    authenticated: true,
    nextLessonId,
    user: {
      id: state.id,
      name: state.name,
      username: state.username,
      email: state.email,
      avatar: state.avatar,
      grade: state.grade,
      role: state.role,
      placementWorld: state.placementWorld,
    },
  });
}

export async function DELETE() {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore signOut errors if cookie is already cleared
    }
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}
