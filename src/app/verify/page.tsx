"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, RefreshCw } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function VerifyOtpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(60);
  const [localPreviewCode, setLocalPreviewCode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState(
    "If that email is valid, we sent a 6-digit verification code. It expires in 10 minutes.",
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedEmail = window.sessionStorage.getItem("pylo:verify-email") || "";
    setEmail(savedEmail);
    const preview = window.sessionStorage.getItem("pylo:local-otp-preview");
    setLocalPreviewCode(preview);

    const endTs = Number(
      window.sessionStorage.getItem("pylo:verify-cooldown") || 0,
    );
    const updateTimer = () => {
      const left = Math.max(0, Math.ceil((endTs - Date.now()) / 1000));
      setCooldown(left);
    };
    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), token: code.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid or expired 6-digit code.");
        return;
      }
      if (data.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/profiles");
      }
    } catch {
      setError("Network error while verifying code.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || !email) return;
    setError(null);
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          captchaToken: "pylo-human-verified",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Please wait before resending.");
        if (data.retryAfterSeconds) setCooldown(data.retryAfterSeconds);
        return;
      }
      setStatusMsg(data.message);
      setCooldown(data.cooldownSeconds ?? 60);
      if (data.localPreviewCode) {
        setLocalPreviewCode(String(data.localPreviewCode));
      }
    } catch {
      setError("Could not resend code right now.");
    }
  };

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-lg mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Link
          href="/signup"
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-[var(--radius-md)] bg-surface border-2 border-outline storybook-btn font-display font-extrabold text-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Change Email
        </Link>

        <Card className="space-y-5">
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
            Enter 6-Digit Code
          </h1>

          <p className="text-sm font-semibold text-ink-muted">{statusMsg}</p>

          {localPreviewCode && (
            <div
              data-testid="local-otp-preview"
              className="p-3.5 rounded-[var(--radius-md)] bg-gold-bg border-2 border-outline text-sm font-extrabold"
            >
              Local Preview Mode (no SMTP configured yet) — your 6-digit code is:{" "}
              <span className="font-mono text-base tracking-widest">
                {localPreviewCode}
              </span>
            </div>
          )}

          <form onSubmit={handleVerify} className="space-y-4">
            {!email && (
              <div className="space-y-1.5">
                <label
                  htmlFor="verify-email"
                  className="block text-sm font-extrabold"
                >
                  Parent Email
                </label>
                <input
                  id="verify-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[48px] px-4 rounded-[var(--radius-md)] bg-surface-alt text-ink border-2 border-outline font-semibold"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="otp-code"
                className="block text-sm font-extrabold"
              >
                6-Digit Code
              </label>
              <input
                id="otp-code"
                type="text"
                inputMode="numeric"
                pattern="\d{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) =>
                  setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                className="w-full min-h-[54px] px-4 rounded-[var(--radius-md)] bg-surface-alt text-ink border-2 border-outline font-mono font-extrabold text-2xl tracking-[0.4em] text-center"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="p-3 rounded-[var(--radius-sm)] bg-danger-bg border-2 border-danger text-sm font-extrabold text-ink"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitting || code.length !== 6}
            >
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              {submitting ? "Verifying…" : "Verify & Continue"}
            </Button>
          </form>

          <div className="flex items-center justify-between pt-2 border-t-2 border-outline-subtle">
            <span className="text-xs font-bold text-ink-muted">
              {cooldown > 0
                ? `Resend code in 0:${String(cooldown).padStart(2, "0")}`
                : "Didn't receive a code?"}
            </span>
            <Button
              variant="secondary"
              onClick={handleResend}
              disabled={cooldown > 0}
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Resend
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
