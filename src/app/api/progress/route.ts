import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFamilyStore } from "@/lib/server/familyStore";
import { getServerSession } from "@/lib/server/session";

const progressSchema = z.object({
  lessonId: z.string().min(1).max(64),
  stars: z.union([z.literal(1), z.literal(2), z.literal(3)]),
});

export async function GET() {
  const session = await getServerSession();
  const isAdmin = session?.role === "admin";
  if (!session || !session.activeChildId) {
    return NextResponse.json({ authenticatedChild: false, isAdmin });
  }
  const store = getFamilyStore();
  const state = store.getChildLearningState(
    session.parentId,
    session.activeChildId,
  );
  if (!state) {
    return NextResponse.json({ authenticatedChild: false, isAdmin });
  }
  return NextResponse.json({ authenticatedChild: true, isAdmin, state });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session || !session.activeChildId) {
    return NextResponse.json(
      { error: "Sign in to a child profile to save progress online." },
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

  const store = getFamilyStore();
  const res = store.recordProgress(
    session.parentId,
    session.activeChildId,
    parsed.data.lessonId,
    parsed.data.stars,
  );
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }
  return NextResponse.json({ ok: true, state: res.state });
}
