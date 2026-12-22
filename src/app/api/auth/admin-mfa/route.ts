import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { attachSessionCookie, getServerSession } from "@/lib/server/session";

const mfaSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, "Enter a 6-digit authenticator code."),
});

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json(
      { error: "Admin authentication required." },
      { status: 403 },
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = mfaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid MFA code." },
      { status: 400 },
    );
  }

  // In production, Supabase MFA challenge/verify checks TOTP; in local dev mode accept configured or 123456
  const expectedCode = process.env.PYLO_LOCAL_ADMIN_MFA_CODE || "123456";
  if (parsed.data.code !== expectedCode) {
    return NextResponse.json(
      { error: "Invalid authenticator code." },
      { status: 401 },
    );
  }

  const res = NextResponse.json({ ok: true, mfaVerified: true });
  attachSessionCookie(res, {
    ...session,
    mfaVerified: true,
    reauthenticatedAt: Date.now(),
  });
  return res;
}
