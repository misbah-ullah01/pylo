import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFamilyStore } from "@/lib/server/familyStore";
import { VALID_PIN_IDS } from "@/lib/server/security";
import { attachSessionCookie, getServerSession } from "@/lib/server/session";

const pinSchema = z.object({
  pin: z
    .array(z.string().refine((v) => VALID_PIN_IDS.has(v), "Invalid picture."))
    .length(4, "Tap 4 pictures."),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Parent sign-in required." },
      { status: 401 },
    );
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = pinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid picture PIN." },
      { status: 400 },
    );
  }

  const store = getFamilyStore();
  const result = store.verifyChildPin(session.parentId, id, parsed.data.pin);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, lockedUntil: result.lockedUntil ?? null },
      { status: result.status },
    );
  }

  const res = NextResponse.json({ ok: true, child: result.child });
  attachSessionCookie(res, {
    ...session,
    activeChildId: result.child.id,
  });
  return res;
}
