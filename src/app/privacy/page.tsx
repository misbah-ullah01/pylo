import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Card } from "@/components/ui/Card";

export default function PrivacyNoticePage() {
  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-[var(--radius-md)] bg-surface border-2 border-outline storybook-btn font-display font-extrabold text-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </Link>

        <Card tone="info" className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-info-text">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Privacy Notice • Version 2026-12-v1
          </p>
          <h1 className="text-3xl font-display font-extrabold">
            How Pylo Protects Your Data
          </h1>
          <p className="text-base font-semibold">
            Pylo is a free, ad-free Python learning adventure built with strict
            privacy-first rules.
          </p>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="space-y-2.5">
            <h2 className="text-xl font-display font-extrabold">
              What We Collect
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm font-semibold">
              <li>
                <strong>Account info:</strong> Your display name, email address,
                securely hashed password, preset avatar, and grade (4–7).
              </li>
              <li>
                <strong>Learning progress:</strong> Completed lessons, earned
                stars, and learning streaks so your progress syncs across
                devices.
              </li>
              <li>
                <strong>Local code drafts:</strong> Code you write in lessons
                or the Playground stays in your browser for 30 days and is{" "}
                <strong>never saved on our servers</strong>.
              </li>
            </ul>
          </Card>

          <Card className="space-y-2.5">
            <h2 className="text-xl font-display font-extrabold">
              What We Never Do
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm font-semibold">
              <li>Zero ads, zero third-party trackers, zero data selling.</li>
              <li>No public profiles, chat rooms, or open leaderboards.</li>
              <li>No user code ever runs on our servers (100% browser sandbox).</li>
              <li>Passwords are never stored in plain text or logged anywhere.</li>
            </ul>
          </Card>
        </div>
      </main>
    </div>
  );
}
