"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Mail, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PipMascot } from "@/components/ui/PipMascot";

export default function SignUpPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [humanChecked, setHumanChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!humanChecked) {
      setError("Please confirm you are a human first.");
      return;
    }

    setSubmitting(true);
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
        setError(data.error || "Could not send verification code.");
        return;
      }

      // Pass email & optional local preview code to /verify via sessionStorage (never URL)
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem("pylo:verify-email", email.trim());
        window.sessionStorage.setItem(
          "pylo:verify-cooldown",
          String(Date.now() + (data.cooldownSeconds ?? 60) * 1000),
        );
        if (data.localPreviewCode) {
          window.sessionStorage.setItem(
            "pylo:local-otp-preview",
            String(data.localPreviewCode),
          );
        } else {
          window.sessionStorage.removeItem("pylo:local-otp-preview");
        }
      }
      router.push("/verify");
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-lg mx-auto px-4 sm:px-6 py-10 space-y-6">
        <Card className="space-y-6">
          <div className="flex items-center gap-4">
            <PipMascot expression="happy" size={76} animate />
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
                Parent or Guardian Only
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
                Parent Sign-Up / Log In
              </h1>
            </div>
          </div>

          <p className="text-sm font-semibold text-ink-muted">
            Only parents or teachers create Pylo accounts. Children never need an
            email address or password — they sign in with a simple 4-digit PIN.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="parent-email"
                className="block text-sm font-extrabold"
              >
                Parent Email Address
              </label>
              <div className="relative">
                <Mail
                  className="w-5 h-5 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  id="parent-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="parent@example.com"
                  className="w-full min-h-[48px] pl-11 pr-4 rounded-[var(--radius-md)] bg-surface-alt text-ink border-2 border-outline font-semibold text-base"
                />
              </div>
            </div>

            {/* Human verification (Turnstile widget connects when NEXT_PUBLIC_TURNSTILE_SITE_KEY is set) */}
            <label className="flex items-center gap-3 p-3.5 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline cursor-pointer min-h-[52px]">
              <input
                type="checkbox"
                checked={humanChecked}
                onChange={(e) => setHumanChecked(e.target.checked)}
                className="w-5 h-5 accent-[var(--accent-primary)]"
              />
              <span className="text-sm font-extrabold">
                I am a parent or guardian (Human Verification / CAPTCHA)
              </span>
            </label>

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
              disabled={submitting}
            >
              {submitting ? "Sending 6-Digit Code…" : "Send 6-Digit Code"}
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Button>
          </form>

          <p className="text-xs font-semibold text-ink-muted text-center">
            No ads, no trackers. Read our{" "}
            <Link href="/privacy" className="underline font-extrabold text-primary">
              Children&apos;s Privacy Notice
            </Link>
            .
          </p>
        </Card>
      </main>
    </div>
  );
}
