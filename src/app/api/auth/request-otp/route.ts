import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getFamilyStore } from "@/lib/server/familyStore";
import { verifyCaptchaToken } from "@/lib/server/security";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/server/supabase";

const requestOtpSchema = z.object({
  email: z.string().trim().email("Please enter a valid parent email address."),
  captchaToken: z.string().min(1, "Please complete the human check first."),
});

const GENERIC_SENT_MESSAGE =
  "If that email is valid, we sent a 6-digit verification code. It expires in 10 minutes.";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = requestOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 },
      );
    }

    const captchaOk = await verifyCaptchaToken(parsed.data.captchaToken);
    if (!captchaOk) {
      return NextResponse.json(
        { error: "Human check failed. Please try again." },
        { status: 400 },
      );
    }

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";

    const store = getFamilyStore();
    const otpResult = store.requestOtp(parsed.data.email, ip);
    if (!otpResult.ok) {
      return NextResponse.json(
        {
          error: otpResult.error,
          retryAfterSeconds: otpResult.retryAfterSeconds,
        },
        { status: 429 },
      );
    }

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      // Ignore user-exists differences so responses stay identical (Brief §E)
      await supabase.auth.signInWithOtp({
        email: parsed.data.email,
        options: { shouldCreateUser: true },
      });
      return NextResponse.json({
        message: GENERIC_SENT_MESSAGE,
        cooldownSeconds: otpResult.cooldownSeconds,
      });
    }

    // Local preview mode (no Supabase env configured): expose devCode ONLY outside real Supabase mode
    return NextResponse.json({
      message: GENERIC_SENT_MESSAGE,
      cooldownSeconds: otpResult.cooldownSeconds,
      localPreviewCode: otpResult.devCode,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not process request. Please try again." },
      { status: 400 },
    );
  }
}
