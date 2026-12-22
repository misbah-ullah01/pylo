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
            Children&apos;s Privacy Notice • Version 2026-12-v1
          </p>
          <h1 className="text-3xl font-display font-extrabold">
            How Pylo Protects Your Child
          </h1>
          <p className="text-base font-semibold">
            Pylo is built for children in grades 4–7 with strict privacy-first
            rules. Parents own the account and stay in complete control.
          </p>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="space-y-2.5">
            <h2 className="text-xl font-display font-extrabold">
              What We Collect
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm font-semibold">
              <li>
                <strong>Parent email:</strong> Used only for 6-digit login codes
                and account notices.
              </li>
              <li>
                <strong>Child profile:</strong> Only a nickname, preset avatar,
                grade (4–7), hashed 4-picture PIN, and learning results (stars,
                streaks, completed lessons).
              </li>
              <li>
                <strong>Local code drafts:</strong> Code your child writes in
                lessons or Playground stays in their browser for 30 days and is{" "}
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
              <li>No child email addresses, phone numbers, or uploaded photos.</li>
              <li>No public profiles, child chat, or open leaderboards.</li>
              <li>No child code ever runs on our servers (100% browser sandbox).</li>
            </ul>
          </Card>
        </div>

        <Card className="space-y-2.5">
          <h2 className="text-xl font-display font-extrabold">
            Parent Rights (Export &amp; Instant Deletion)
          </h2>
          <p className="text-sm font-semibold">
            At any time from the{" "}
            <Link href="/parent" className="underline font-extrabold text-primary">
              Parent Dashboard
            </Link>
            , you can download a complete JSON export of your family&apos;s data
            or permanently delete a child profile. Deleting a child immediately
            cascades and erases all of their progress, streaks, consents, and
            rewards.
          </p>
        </Card>
      </main>
    </div>
  );
}
