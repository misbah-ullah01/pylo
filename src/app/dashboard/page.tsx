"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { ChildAvatar } from "@/components/ui/ChildAvatar";
import { ProgressStars } from "@/components/ui/ProgressStars";
import { linkSolid } from "@/components/ui/linkStyles";
import {
  LESSONS_BY_ID,
  LESSON_SEQUENCE,
  getNextLessonId,
} from "@/data/curriculum";
import { useLearningState } from "@/lib/progress/useLearningState";

function Bar({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className="h-2.5 rounded-full bg-surface-alt border border-outline-subtle overflow-hidden"
    >
      <div className="h-full bg-primary" style={{ width: `${(value / max) * 100}%` }} />
    </div>
  );
}

export default function StudentDashboardPage() {
  const { learning, loaded } = useLearningState();

  // In course order, so the list reads as a path and not as a log.
  const doneIds = LESSON_SEQUENCE.filter((id) => learning.completed[id]);
  const nextLesson =
    LESSONS_BY_ID[getNextLessonId(learning.completed, learning.placementWorld ?? 1)];
  const toImprove = doneIds.filter((id) => learning.completed[id] < 3);

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-12 pb-16">
        {!loaded ? (
          <div className="animate-pulse space-y-4" aria-hidden="true">
            <div className="h-9 w-72 rounded bg-surface-alt" />
            <div className="h-28 w-full rounded bg-surface-alt" />
          </div>
        ) : (
          <div className="space-y-12">
            <header className="flex flex-wrap items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <ChildAvatar avatarId={learning.avatar} size={72} />
                <div>
                  <h1 className="text-3xl sm:text-4xl font-display font-extrabold">
                    {learning.isAuthenticated
                      ? `${learning.name}'s Coding Journey`
                      : "Your Coding Journey"}
                  </h1>
                  <p className="text-lg text-ink-muted">
                    {learning.grade ? `Grade ${learning.grade}. ` : ""}
                    Next: {nextLesson.title}
                  </p>
                </div>
              </div>
              <Link href={`/lesson/${nextLesson.id}`} className={linkSolid}>
                {doneIds.length === 0 ? "Start lesson 1" : "Continue"}
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
            </header>

            <section aria-label="Your progress" className="grid sm:grid-cols-3 gap-x-10 gap-y-8">
              <div className="space-y-2">
                <h2 className="text-ink-muted font-sans font-normal tracking-normal text-base">Lessons finished</h2>
                <p className="text-4xl font-display font-extrabold">
                  {doneIds.length}
                  <span className="text-xl text-ink-muted font-normal"> of {LESSON_SEQUENCE.length}</span>
                </p>
                <Bar value={doneIds.length} max={LESSON_SEQUENCE.length} label="Lessons finished" />
              </div>
              <div className="space-y-2">
                <h2 className="text-ink-muted font-sans font-normal tracking-normal text-base">Stars earned</h2>
                <p className="text-4xl font-display font-extrabold">{learning.starsEarned} ★</p>
                <p className="text-ink-muted">Every lesson has three.</p>
              </div>
              <div className="space-y-2">
                <h2 className="text-ink-muted font-sans font-normal tracking-normal text-base">Days in a row</h2>
                <p className="text-4xl font-display font-extrabold">{learning.streakDays}</p>
                <p className="text-ink-muted">
                  {learning.freezesLeft === 0
                    ? "Come back tomorrow to add one."
                    : `You can miss ${learning.freezesLeft} ${learning.freezesLeft === 1 ? "day" : "days"} and keep it.`}
                </p>
              </div>
            </section>

            <section aria-labelledby="done-heading" className="space-y-4">
              <div>
                <h2 id="done-heading" className="text-2xl font-display font-bold">
                  Lessons you have finished
                </h2>
                <p className="text-lg text-ink-muted">
                  {doneIds.length === 0
                    ? "Nothing here yet. Finish lesson 1 and it will appear, ready to review."
                    : toImprove.length > 0
                      ? `${toImprove.length} of these still ${toImprove.length === 1 ? "has a star" : "have stars"} to earn. Open one to review the lecture or finish the last steps.`
                      : "Three stars on every one. Open any of them to review."}
                </p>
              </div>
              {doneIds.length > 0 && (
                <ul className="border-t border-outline-subtle">
                  {doneIds.map((id) => {
                    const lesson = LESSONS_BY_ID[id];
                    return (
                      <li key={id} className="border-b border-outline-subtle">
                        <Link
                          href={`/lesson/${id}`}
                          className="min-h-[60px] py-3 px-2 flex items-center justify-between gap-4 hover:bg-surface-alt/60"
                        >
                          <span>
                            <span className="block font-bold text-lg leading-snug">{lesson.title}</span>
                            <span className="block text-ink-muted">{lesson.worldTitle}</span>
                          </span>
                          <ProgressStars earned={learning.completed[id]} size="sm" className="shrink-0" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
