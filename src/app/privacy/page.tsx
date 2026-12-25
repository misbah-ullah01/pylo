import React from "react";
import Link from "next/link";
import { ArrowLeft, Mail, ShieldCheck, Trash2, Users } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Card } from "@/components/ui/Card";

export default function PrivacyNoticePage() {
  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-surface border-2 border-outline storybook-btn font-display font-extrabold text-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to Home
        </Link>

        <Card tone="info" className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-info-text">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Children&apos;s Privacy Notice • Version 2026-12-v2
          </p>
          <h1 className="text-3xl font-display font-extrabold">
            How Pylo Protects Learners &amp; Families
          </h1>
          <p className="text-base font-semibold">
            Pylo is a free, ad-free Python learning platform built with strict
            privacy-first rules for young learners and their parents.
          </p>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="space-y-2.5">
            <h2 className="text-xl font-display font-extrabold">
              What We Collect
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm font-semibold">
              <li>
                <strong>Account info:</strong> Display name, unique username,
                email address (parents can register children with a custom
                family email), securely hashed password, preset avatar, and
                grade (4–8).
              </li>
              <li>
                <strong>Learning progress:</strong> Completed lessons, earned
                stars, placement level, and learning streak counts so progress
                syncs across devices.
              </li>
              <li>
                <strong>Local code drafts:</strong> Code written in lessons or
                the Playground stays locally in the browser for{" "}
                <strong>30 days</strong> and is{" "}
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
              <li>
                No learner code ever executes on our servers (100% browser
                sandboxed Pyodide).
              </li>
              <li>
                All Bot Check AI helpers in Worlds 1–13 are pre-written and
                scripted — no child code or personal details are sent to any
                external AI company.
              </li>
            </ul>
          </Card>
        </div>

        {/* Fix B23: Parental Consent, Oversight, Data Retention, Contact & Deletion */}
        <Card className="space-y-3">
          <h2 className="text-xl font-display font-extrabold flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Parental Oversight, Data Retention &amp; Deletion
          </h2>
          <ul className="list-disc pl-5 space-y-1.5 text-sm font-semibold">
            <li>
              <strong>Parental Consent &amp; Control Panel:</strong> Parents and
              guardians can create a separate{" "}
              <Link href="/parent" className="text-primary underline font-bold">
                Parent Control Panel
              </Link>{" "}
              account to register their children, view progress reports, and
              reset their children&apos;s passwords. Learners under 13 should
              have a parent or guardian create or approve their account.
            </li>
            <li>
              <strong>How long we keep data:</strong> Account profile and
              learning progress are kept only while the account is active.
              Browser code drafts expire automatically after 30 days.
            </li>
            <li className="flex items-start gap-1.5">
              <Trash2 className="w-4 h-4 text-danger shrink-0 mt-0.5" />
              <span>
                <strong>Account Deletion &amp; Contact:</strong> To request
                complete permanent deletion of any account and all associated
                database rows (profiles, progress, streaks, attempts), email us
                at{" "}
                <a
                  href="mailto:misbahu094@gmail.com"
                  className="text-primary underline font-bold inline-flex items-center gap-1"
                >
                  <Mail className="w-3.5 h-3.5" />
                  misbahu094@gmail.com
                </a>
                . Deletion cascades immediately across our entire database.
              </span>
            </li>
          </ul>
        </Card>
      </main>
    </div>
  );
}
