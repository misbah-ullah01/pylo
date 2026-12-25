import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSameOriginRequest } from "@/lib/server/security";
import { attachSessionCookie, getServerSession } from "@/lib/server/session";
import { setPlacementWorld } from "@/lib/server/userRepository";

const placementSchema = z.object({
  placementWorld: z.number().int().min(1).max(4),
});

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Cross-origin request blocked." },
      { status: 403 },
    );
  }

  const session = await getServerSession();
  const body = await req.json().catch(() => null);
  const parsed = placementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid placement world." },
      { status: 400 },
    );
  }

  if (!session) {
    return NextResponse.json({
      ok: true,
      placementWorld: parsed.data.placementWorld,
      savedOnline: false,
    });
  }

  await setPlacementWorld(session.userId, parsed.data.placementWorld);
  const res = NextResponse.json({
    ok: true,
    placementWorld: parsed.data.placementWorld,
    savedOnline: true,
  });
  attachSessionCookie(res, {
    ...session,
    placementWorld: Math.max(session.placementWorld || 1, parsed.data.placementWorld),
  });
  return res;
}
