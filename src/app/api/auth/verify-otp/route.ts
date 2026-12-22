import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFamilyStore } from "@/lib/server/familyStore";
import { attachSessionCookie } from "@/lib/server/session";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/server/supabase";

const verifyOtpSchema = z.object({
  email: z.string().trim().email(),
  token: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit code from your email."),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifyOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid 6-digit code." },
        { status: 400 },
      );
    }

    const store = getFamilyStore();

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      const { data, error } = await supabase.auth.verifyOtp({
        email: parsed.data.email,
        token: parsed.data.token,
        type: "email",
      });
      if (error || !data.user) {
        return NextResponse.json(
          { error: "Invalid or expired 6-digit code." },
          { status: 401 },
        );
      }
      const parent = store.ensureParent(parsed.data.email);
      const res = NextResponse.json({
        ok: true,
        role: parent.role,
        hasConsent: store.hasActiveConsent(parent.id),
      });
      attachSessionCookie(res, {
        parentId: data.user.id,
        email: parsed.data.email.toLowerCase(),
        role: parent.role,
        mfaVerified: false,
        activeChildId: null,
        parentGateUnlocked: true,
        reauthenticatedAt: Date.now(),
      });
      return res;
    }

    const verified = store.verifyOtp(parsed.data.email, parsed.data.token);
    if (!verified.ok) {
      return NextResponse.json({ error: verified.error }, { status: 401 });
    }

    const res = NextResponse.json({
      ok: true,
      role: verified.parent.role,
      hasConsent: store.hasActiveConsent(verified.parent.id),
    });
    attachSessionCookie(res, {
      parentId: verified.parent.id,
      email: verified.parent.email,
      role: verified.parent.role,
      mfaVerified: false,
      activeChildId: null,
      parentGateUnlocked: true,
      reauthenticatedAt: Date.now(),
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Could not verify code. Please try again." },
      { status: 400 },
    );
  }
}
