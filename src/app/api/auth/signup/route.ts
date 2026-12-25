import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  USERNAME_REGEX,
  VALID_AVATAR_IDS,
  isSameOriginRequest,
} from "@/lib/server/security";
import { attachSessionCookie } from "@/lib/server/session";
import { registerUser } from "@/lib/server/userRepository";

const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter a name.")
    .max(40, "Name must be 40 characters or fewer."),
  username: z
    .string()
    .trim()
    .regex(
      USERNAME_REGEX,
      "Username must be 3-24 characters using letters, numbers, or underscores.",
    )
    .optional(),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be 128 characters or fewer."),
  avatar: z
    .string()
    .refine((v) => VALID_AVATAR_IDS.has(v), "Please choose a valid avatar.")
    .optional()
    .default("snow-leopard"),
  grade: z.number().int().min(4).max(8).optional().default(6),
  accountType: z.enum(["student", "parent"]).optional().default("student"),
  timezone: z.string().trim().min(1).max(64).optional(),
});

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Cross-origin request blocked." },
      { status: 403 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid sign-up details." },
      { status: 400 },
    );
  }

  const result = await registerUser(parsed.data);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  const res = NextResponse.json(
    {
      ok: true,
      user: {
        id: result.user.id,
        name: result.user.name,
        username: result.user.username,
        email: result.user.email,
        avatar: result.user.avatar,
        grade: result.user.grade,
        role: result.user.role,
        placementWorld: result.user.placementWorld,
      },
    },
    { status: 201 },
  );

  attachSessionCookie(res, {
    userId: result.user.id,
    name: result.user.name,
    username: result.user.username,
    email: result.user.email,
    role: result.user.role,
    avatar: result.user.avatar,
    grade: result.user.grade,
    placementWorld: result.user.placementWorld,
  });

  return res;
}
