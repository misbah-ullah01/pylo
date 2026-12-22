import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFamilyStore } from "@/lib/server/familyStore";
import { FOUR_DIGIT_PIN_REGEX } from "@/lib/server/security";
import { attachSessionCookie, getServerSession } from "@/lib/server/session";

const pinSchema = z.object({
  mode: z.enum(["set", "verify"]),
  pin: z.string().trim().regex(FOUR_DIGIT_PIN_REGEX, "Enter a 4-digit Parent PIN."),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Parent sign-in required." },
      { status: 401 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = pinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid 4-digit PIN." },
      { status: 400 },
    );
  }

  const store = getFamilyStore();

  if (parsed.data.mode === "set") {
    if (!session.parentGateUnlocked) {
      return NextResponse.json(
        { error: "Unlock Parent Area first to change the Parent PIN." },
        { status: 403 },
      );
    }
    store.setParentPin(session.parentId, parsed.data.pin);
    return NextResponse.json({ ok: true, hasParentPin: true });
  }

  // mode === "verify": unlocks Parent Gate without needing to wait for an email OTP!
  const verified = store.verifyParentPin(session.parentId, parsed.data.pin);
  if (!verified.ok) {
    return NextResponse.json(
      { error: verified.error },
      { status: verified.status },
    );
  }

  const res = NextResponse.json({ ok: true, parentGateUnlocked: true });
  attachSessionCookie(res, {
    ...session,
    parentGateUnlocked: true,
    reauthenticatedAt: Date.now(),
  });
  return res;
}
