import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFamilyStore } from "@/lib/server/familyStore";
import {
  FOUR_DIGIT_PIN_REGEX,
  PRIVACY_NOTICE_VERSION,
} from "@/lib/server/security";
import { getServerSession } from "@/lib/server/session";

const consentSchema = z.object({
  agreedToPrivacyNotice: z.literal(true),
  isParentOrGuardian: z.literal(true),
  noticeVersion: z.literal(PRIVACY_NOTICE_VERSION),
  parentPin: z
    .string()
    .trim()
    .regex(FOUR_DIGIT_PIN_REGEX, "Parent PIN must be 4 digits.")
    .optional(),
});

export async function POST(req: NextRequest) {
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
        error: "Parent re-authentication is required to record consent.",
      },
      { status: 403 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = consentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please confirm you are a parent or guardian and agree to the privacy notice." },
      { status: 400 },
    );
  }

  const store = getFamilyStore();
  if (parsed.data.parentPin) {
    store.setParentPin(session.parentId, parsed.data.parentPin);
  }
  const consent = store.recordConsent(
    session.parentId,
    "verified-email-otp-and-parent-declaration",
    parsed.data.noticeVersion,
  );
  return NextResponse.json({
    ok: true,
    consent,
    hasParentPin: store.hasParentPin(session.parentId),
  });
}
