import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSameOriginRequest } from "@/lib/server/security";
import { getServerSession } from "@/lib/server/session";
import {
  getUserLearningState,
  recordUserProgress,
} from "@/lib/server/userRepository";

const progressSchema = z.object({
  lessonId: z.string().min(1).max(64),
  stars: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      isAdmin: false,
      canPreviewAll: false,
    });
  }
  const state = await getUserLearningState(session.userId);
  if (!state) {
    return NextResponse.json({
      authenticated: false,
      isAdmin: false,
      canPreviewAll: false,
    });
  }
  return NextResponse.json({
    authenticated: true,
    isAdmin: state.role === "admin",
    canPreviewAll: state.role === "admin" || state.role === "parent",
    state,
  });
}

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Cross-origin request blocked." },
      { status: 403 },
    );
  }

  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Sign in to save your progress online." },
      { status: 401 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = progressSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid progress payload." },
      { status: 400 },
    );
  }

  const res = await recordUserProgress(
    session.userId,
    parsed.data.lessonId,
    parsed.data.stars,
  );
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }
  return NextResponse.json({ ok: true, state: res.state });
}
