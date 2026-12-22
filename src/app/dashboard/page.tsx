"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Flame,
  Play,
  RotateCcw,
  Snowflake,
  Star,
} from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Card } from "@/components/ui/Card";
import { ChildAvatar } from "@/components/ui/ChildAvatar";
import { ProgressStars } from "@/components/ui/ProgressStars";
import {
  CURRICULUM_WORLDS,
  LESSONS_BY_ID,
  LESSON_SEQUENCE,
} from "@/data/curriculum";
import {
  createEmptyLearningState,
  loadLocalLearningState,
  type ChildLearningState,
} from "@/lib/progress/localProgress";

export default function StudentDashboardPage() {
  const [learning, setLearning] = useState<ChildLearningState>(
    createEmptyLearningState,
  );

  useEffect(() => {
    let active = true;
    fetch("/api/progress")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.authenticated && data.state) {
          setLearning({
            ...data.state,
            isAuthenticated: true,
          });
        } else {
          setLearning(loadLocalLearningState());
        }
      })
      .catch(() => {
        if (active) setLearning(loadLocalLearningState());
      });
    return () => {
      active = false;
    };
  }, []);

  const completedIds = Object.keys(learning.completed);
  const completionPct = Math.round(
    (completedIds.length / LESSON_SEQUENCE.length) * 100,
  );
  const nextLessonId =
    LESSON_SEQUENCE.find((id) => !learning.completed[id]) ?? LESSON_SEQUENCE[0];
  const daysTowardFreeze = learning.streakDays % 3;

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Student Hero */}
        <Card
          tone="gold"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-5"
        >
          <div className="flex items-center gap-4">
            <ChildAvatar avatarId={learning.avatar} size={84} />
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-gold-text">
                Student Dashboard
                {learning.grade ? ` • Grade ${learning.grade}` : ""}
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
                {learning.isAuthenticated
                  ? `${learning.name}'s Coding Journey`
                  : "Your Coding Journey"}
              </h1>
              <p className="text-sm font-semibold mt-0.5">
                {completedIds.length === 0
                  ? "Fresh start! Complete Lesson 1 to earn your first stars and start your streak."
                  : `You have finished ${completedIds.length} of ${LESSON_SEQUENCE.length} lessons — keep going!`}
              </p>
            </div>
          </div>

          <Link
            href={`/lesson/${nextLessonId}`}
            className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-[var(--radius-lg)] bg-primary text-primary-fg font-display font-extrabold border-[2.5px] border-outline storybook-btn shrink-0"
          >
            <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            {completedIds.length === 0 ? "Start Lesson 1" : "Next Lesson"}
          </Link>
        </Card>

        {/* Metrics */}
        <section
          aria-label="Student progress stats"
          className="grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <Card interactive className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                Lessons Finished
              </p>
              <BookOpen className="w-5 h-5 text-primary" aria-hidden="true" />
            </div>
            <p className="text-3xl font-display font-extrabold">
              {completedIds.length} / {LESSON_SEQUENCE.length}
            </p>
            <div
              role="progressbar"
              aria-label="Overall course progress"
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
          </Card>

          <Card interactive className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                Stars Earned
              </p>
              <Star
                className="w-5 h-5 text-gold fill-gold"
                aria-hidden="true"
              />
            </div>
            <p className="text-3xl font-display font-extrabold">
              {learning.starsEarned} ★
            </p>
            <p className="text-xs font-bold text-ink-muted">
              Up to {LESSON_SEQUENCE.length * 3} ★ across available worlds
            </p>
          </Card>

          <Card interactive className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                Streak &amp; Freezes
              </p>
              <Flame className="w-5 h-5 text-warm" aria-hidden="true" />
            </div>
            <p className="text-3xl font-display font-extrabold">
              {learning.streakDays}{" "}
              {learning.streakDays === 1 ? "day" : "days"}
            </p>
            <p className="text-xs font-bold text-ink-muted inline-flex items-center gap-1">
              <Snowflake className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              {learning.freezesLeft} earned • {daysTowardFreeze}/3 days to next
              freeze
            </p>
          </Card>
        </section>

        {/* World Progress */}
        <Card className="space-y-4">
          <h2 className="text-xl font-display font-extrabold flex items-center gap-2">
            <Award className="w-5 h-5 text-gold" aria-hidden="true" />
            World Progress
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CURRICULUM_WORLDS.map((w) => {
              const done = w.lessonIds.filter(
                (id) => (learning.completed[id] ?? 0) > 0,
              ).length;
              const stars = w.lessonIds.reduce(
                (s, id) => s + (learning.completed[id] ?? 0),
                0,
              );
              return (
                <div
                  key={w.id}
                  className="p-4 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline space-y-1.5"
                >
                  <p className="text-xs font-extrabold uppercase text-ink-muted">
                    World {w.number} • {w.mode}
                  </p>
                  <h3 className="text-lg font-display font-extrabold">
                    {w.title}
                  </h3>
                  <p className="text-sm font-bold">
                    {done}/{w.lessonIds.length} lessons • {stars}/
                    {w.lessonIds.length * 3} ★
                  </p>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Completed Lessons (Replay Anytime) */}
        <Card className="space-y-3">
          <h2 className="text-xl font-display font-extrabold">
            Completed Lessons (Replay Anytime)
          </h2>
          {completedIds.length === 0 ? (
            <p className="text-sm font-semibold text-ink-muted">
              No lessons finished yet — start World 1, Lesson 1 and your solved
              lessons will appear here!
            </p>
          ) : (
            <ul className="space-y-2.5">
              {completedIds.map((id) => {
                const lesson = LESSONS_BY_ID[id];
                if (!lesson) return null;
                return (
                  <li key={id}>
                    <Link
                      href={`/lesson/${id}`}
                      className="min-h-[56px] p-3.5 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline-subtle hover:border-primary flex items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-extrabold text-sm">{lesson.title}</p>
                        <p className="text-xs font-semibold text-ink-muted inline-flex items-center gap-1">
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          {lesson.worldTitle} — tap to review or replay
                        </p>
                      </div>
                      <ProgressStars earned={learning.completed[id]} size="sm" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </main>
    </div>
  );
}
