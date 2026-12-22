import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFamilyStore } from "@/lib/server/familyStore";
import { FOUR_DIGIT_PIN_REGEX } from "@/lib/server/security";
import { attachSessionCookie, getServerSession } from "@/lib/server/session";

const resetPinSchema = z.object({
  pin: z
    .string()
    .trim()
    .regex(FOUR_DIGIT_PIN_REGEX, "Enter a new 4-digit PIN."),
});

export async function PATCH(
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
  if (!session.parentGateUnlocked) {
    return NextResponse.json(
      {
        code: "PARENT_REAUTH_REQUIRED",
        error: "Unlock Parent Area first to reset a child PIN.",
      },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = resetPinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid 4-digit PIN." },
      { status: 400 },
    );
  }

  const store = getFamilyStore();
  const res = store.resetChildPin(session.parentId, id, parsed.data.pin);
  if (!res.ok) {
    return NextResponse.json({ error: res.error }, { status: res.status });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Parent sign-in required." },
      { status: 401 },
    );
  }
  if (!session.parentGateUnlocked) {
    return NextResponse.json(
      {
        code: "PARENT_REAUTH_REQUIRED",
        error: "Parent re-authentication is required to delete a child profile.",
      },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  const store = getFamilyStore();
  const result = store.deleteChild(session.parentId, id);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  const res = NextResponse.json({ ok: true, deletedChildId: id });
  if (session.activeChildId === id) {
    attachSessionCookie(res, { ...session, activeChildId: null });
  }
  return res;
}
