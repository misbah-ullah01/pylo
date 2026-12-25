import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isSameOriginRequest } from "@/lib/server/security";
import { attachSessionCookie } from "@/lib/server/session";
import { loginUser } from "@/lib/server/userRepository";

const loginSchema = z
  .object({
    identifier: z.string().trim().min(1).max(120).optional(),
    email: z.string().trim().min(1).max(120).optional(),
    password: z.string().min(1, "Please enter your password.").max(128),
  })
  .refine((d) => Boolean(d.identifier || d.email), {
    message: "Please enter your email or username.",
  });

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json(
      { error: "Cross-origin request blocked." },
      { status: 403 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid login details." },
      { status: 400 },
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const identifier = (parsed.data.identifier || parsed.data.email || "").trim();

  const result = await loginUser(identifier, parsed.data.password, ip);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error },
      { status: result.status },
    );
  }

  const res = NextResponse.json({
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
  });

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
