import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFamilyStore } from "@/lib/server/familyStore";
import { FOUR_DIGIT_PIN_REGEX, VALID_AVATAR_IDS } from "@/lib/server/security";
import { getServerSession } from "@/lib/server/session";

const createChildSchema = z.object({
  nickname: z
    .string()
    .trim()
    .min(1, "Nickname is required.")
    .max(24, "Nickname must be 24 characters or fewer."),
  avatar: z.string().refine((v) => VALID_AVATAR_IDS.has(v), "Invalid avatar."),
  grade: z.number().int().min(4).max(7),
  pin: z
    .string()
    .trim()
    .regex(FOUR_DIGIT_PIN_REGEX, "Enter a 4-digit PIN (e.g. 1234)."),
  timezone: z.string().trim().min(1).max(64).optional(),
});

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json(
      { error: "Parent sign-in required." },
      { status: 401 },
    );
  }
  const store = getFamilyStore();
  const children = store.listChildrenForParent(session.parentId);
  return NextResponse.json({
    children,
    hasConsent: store.hasActiveConsent(session.parentId),
    parentGateUnlocked: Boolean(session.parentGateUnlocked),
  });
}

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
        error: "Parent re-authentication is required to add a child profile.",
      },
      { status: 403 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = createChildSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Invalid child profile data.",
      },
      { status: 400 },
    );
  }

  const store = getFamilyStore();
  const created = store.createChild(session.parentId, parsed.data);
  if (!created.ok) {
    return NextResponse.json(
      { error: created.error },
      { status: created.status },
    );
  }
  return NextResponse.json({ child: created.child }, { status: 201 });
}
