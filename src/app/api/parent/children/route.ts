import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireParent } from "@/lib/server/parentGuard";
import { USERNAME_REGEX, VALID_AVATAR_IDS } from "@/lib/server/security";
import { parentListChildren, registerUser } from "@/lib/server/userRepository";

const createChildSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Child's name is required.")
    .max(40, "Name must be 40 characters or fewer."),
  username: z
    .string()
    .trim()
    .regex(
      USERNAME_REGEX,
      "Username must be 3-24 characters (letters, numbers, or underscores).",
    ),
  email: z.string().trim().email("Please enter a valid custom email for this child."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be 128 characters or fewer."),
  avatar: z
    .string()
    .refine((v) => VALID_AVATAR_IDS.has(v), "Please select a valid avatar.")
    .optional()
    .default("snow-leopard"),
  grade: z.number().int().min(4).max(8).optional().default(6),
});

export async function GET(req: NextRequest) {
  const guard = await requireParent(req);
  if (!guard.ok) return guard.response;

  const children = await parentListChildren(guard.parentUser.id);
  return NextResponse.json({ children });
}

export async function POST(req: NextRequest) {
  const guard = await requireParent(req);
  if (!guard.ok) return guard.response;

  const body = await req.json().catch(() => null);
  const parsed = createChildSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid child details." },
      { status: 400 },
    );
  }

  const created = await registerUser({
    ...parsed.data,
    accountType: "student",
    parentId: guard.parentUser.id,
  });

  if (!created.ok) {
    return NextResponse.json(
      { error: created.error },
      { status: created.status },
    );
  }

  return NextResponse.json({ ok: true, child: created.user }, { status: 201 });
}
