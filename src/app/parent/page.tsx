"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Download,
  Flame,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { ProgressStars } from "@/components/ui/ProgressStars";
import { sampleParentChildren } from "@/data/sampleData";

export default function ParentDashboardPage() {
  const [selectedChildId, setSelectedChildId] = useState(
    sampleParentChildren[0].id,
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const child =
    sampleParentChildren.find((c) => c.id === selectedChildId) ??
    sampleParentChildren[0];

  const completionPct = Math.round(
    (child.lessonsCompleted / child.totalLessons) * 100,
  );

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              <ShieldCheck className="w-4 h-4 text-primary" aria-hidden="true" />
              Parent Dashboard • No Ads • No Trackers
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
              Family Learning Overview
            </h1>
          </div>

          <div
            role="group"
            aria-label="Select child profile"
            className="flex flex-wrap gap-2.5"
          >
            {sampleParentChildren.map((c) => {
              const active = c.id === child.id;
              return (
                <Button
                  key={c.id}
                  variant={active ? "primary" : "secondary"}
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedChildId(c.id);
                    setNotice(null);
                  }}
                >
                  {c.nickname} (Grade {c.grade})
                </Button>
              );
            })}
          </div>
        </div>

        {/* Summary Metrics */}
        <section
          aria-label={`${child.nickname}'s learning summary`}
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <Card interactive className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                Lessons Finished
              </p>
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-info-bg border-2 border-outline"
              >
                <BookOpen className="w-4 h-4 text-info-text" />
              </span>
            </div>
            <p className="text-3xl font-display font-extrabold">
              {child.lessonsCompleted} / {child.totalLessons}
            </p>
            <div
              role="progressbar"
              aria-label="Course completion percentage"
              aria-valuenow={completionPct}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-3 w-full rounded-full bg-surface-alt border-2 border-outline overflow-hidden"
            >
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <p className="text-sm font-semibold text-ink-muted">
              {child.currentWorld}
            </p>
          </Card>

          <Card interactive className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                Stars Earned
              </p>
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-gold-bg border-2 border-outline"
              >
                <Star className="w-4 h-4 text-gold fill-gold" />
              </span>
            </div>
            <p className="text-3xl font-display font-extrabold">
              {child.starsEarned} ★
            </p>
            <p className="text-sm font-semibold text-ink-muted">
              Core lessons unlock by passing
            </p>
          </Card>

          <Card interactive className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                Practice Streak
              </p>
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-surface-alt border-2 border-outline"
              >
                <Flame className="w-4 h-4 text-warm" />
              </span>
            </div>
            <p className="text-3xl font-display font-extrabold">
              {child.streakDays} days
            </p>
            <p className="text-sm font-semibold text-ink-muted">
              {child.freezesLeft} rest freeze available
            </p>
          </Card>
        </section>

        {/* Strengths & Needs Practice */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card tone="info" className="space-y-2.5">
            <h2 className="text-xl font-display font-extrabold">
              What {child.nickname} Is Great At
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm font-bold">
              {child.strengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>

          <Card tone="alt" className="space-y-2.5">
            <h2 className="text-xl font-display font-extrabold">
              Where Extra Practice Helps
            </h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm font-bold">
              {child.needsPractice.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">Recent Activity</h2>
          <ul className="space-y-2.5">
            {child.recentActivity.map((item, idx) => (
              <li
                key={idx}
                className="p-3.5 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <p className="font-extrabold text-sm">{item.summary}</p>
                  <p className="text-xs font-semibold text-ink-muted">
                    {item.when} • {item.hintsUsed}{" "}
                    {item.hintsUsed === 1 ? "hint" : "hints"} used
                  </p>
                </div>
                <ProgressStars earned={item.stars} size="sm" />
              </li>
            ))}
          </ul>
        </Card>

        {/* Privacy & Data Controls */}
        <Card className="space-y-4">
          <div>
            <h2 className="text-xl font-display font-extrabold">
              Privacy &amp; Data Controls
            </h2>
            <p className="text-sm font-semibold text-ink-muted mt-1">
              We store only nickname, avatar, grade, and lesson results — never
              child source code, ads, or trackers.
            </p>
          </div>

          {notice && (
            <p
              role="status"
              className="p-3.5 rounded-[var(--radius-sm)] bg-success-bg border-2 border-success text-sm font-extrabold text-ink animate-pop-in"
            >
              {notice}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button
              variant="secondary"
              onClick={() =>
                setNotice(
                  `Sample export ready for ${child.nickname}'s learning summary (JSON).`,
                )
              }
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              Export Family Data
            </Button>
            <Button
              variant="danger"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Delete {child.nickname}&apos;s Profile
            </Button>
          </div>
        </Card>
      </main>

      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        title={`Delete ${child.nickname}'s profile?`}
        description="This permanently removes their nickname, avatar, stars, streaks, and results. (Sample preview — no data deleted in Phase 1.)"
      >
        <div className="flex justify-end gap-3 mt-4">
          <Button
            variant="secondary"
            onClick={() => setDeleteDialogOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setDeleteDialogOpen(false);
              setNotice(
                `Preview confirmed: in Phase 3, deleting ${child.nickname} cascades all child rows.`,
              );
            }}
          >
            Confirm Delete
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
