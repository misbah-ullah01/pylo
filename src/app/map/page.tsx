"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Flame,
  Lock,
  Play,
  RotateCcw,
  Snowflake,
  Sparkles,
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
  isLessonUnlocked,
} from "@/data/curriculum";
import {
  createEmptyLearningState,
  loadLocalLearningState,
  type ChildLearningState,
} from "@/lib/progress/localProgress";

const modeBadgeStyles: Record<string, string> = {
  Blocks: "bg-success-bg text-ink border-outline",
  Bridge: "bg-gold-bg text-gold-text border-outline",
  Python: "bg-info-bg text-info-text border-outline",
  AI: "bg-violet text-violet-fg border-outline",
};

const COMING_SOON_WORLDS = [
  {
    id: "w03",
    number: 3,
    title: "Choice Castle",
    theme: "Conditions, true/false & variables (Blocks)",
    mode: "Blocks" as const,
  },
  {
    id: "w05",
    number: 5,
    title: "Variable Valley",
    theme: "Data types, input(), conversion & operators",
    mode: "Python" as const,
  },
];

export default function WorldMapPage() {
  const [learning, setLearning] = useState<ChildLearningState>(
    createEmptyLearningState,
  );
  const [selectedWorldId, setSelectedWorldId] = useState("w01");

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

  // Next unlocked uncompleted lesson (for fresh accounts, this is ALWAYS w01-l01!)
  const nextLessonId =
    LESSON_SEQUENCE.find((id) => !learning.completed[id]) ?? LESSON_SEQUENCE[0];
  const nextLesson = LESSONS_BY_ID[nextLessonId];

  const selectedWorld =
    CURRICULUM_WORLDS.find((w) => w.id === selectedWorldId) ??
    CURRICULUM_WORLDS[0];

  const selectedWorldFirstUnlocked =
    selectedWorld.lessonIds.find((id) =>
      isLessonUnlocked(id, learning.completed),
    ) ?? null;

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-7">
        {/* Real Child Status Banner (Zero fake progress for fresh accounts!) */}
        <Card
          tone="gold"
          className="relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-5"
        >
          <div className="flex items-center gap-4">
            <ChildAvatar avatarId={learning.avatar} size={78} />
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-text">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                {learning.isAuthenticated
                  ? `Welcome, ${learning.name}!`
                  : "Start Your Python Adventure!"}
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold leading-tight">
                Up Next: {nextLesson.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2.5 mt-2 text-sm font-extrabold">
                <span
                  data-testid="map-stars-count"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
                >
                  <Star
                    className="w-4 h-4 text-gold fill-gold"
                    aria-hidden="true"
                  />
                  {learning.starsEarned}{" "}
                  {learning.starsEarned === 1 ? "Star" : "Stars"}
                </span>
                <span
                  data-testid="map-streak-count"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
                >
                  <Flame className="w-4 h-4 text-warm" aria-hidden="true" />
                  {learning.streakDays}-Day Streak
                </span>
                <span
                  data-testid="map-freeze-count"
                  title="Earn a Streak Freeze every 3 streak days or by completing a World Boss Project!"
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
                >
                  <Snowflake className="w-4 h-4 text-primary" aria-hidden="true" />
                  {learning.freezesLeft}{" "}
                  {learning.freezesLeft === 1 ? "Freeze" : "Freezes"}
                </span>
              </div>
              <p className="text-xs font-bold text-ink mt-1.5">
                Tip: Earn a Streak Freeze every 3 consecutive days or by
                finishing a World Boss Project!
              </p>
            </div>
          </div>

          <Link
            href={`/lesson/${nextLessonId}`}
            className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-7 py-3 rounded-[var(--radius-lg)] bg-primary text-primary-fg font-display font-extrabold text-lg border-[2.5px] border-outline storybook-btn animate-pulse-ring shrink-0"
          >
            <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            {learning.starsEarned === 0
              ? "Start Lesson 1"
              : "Continue Adventure"}
          </Link>
        </Card>

        {/* Map + World Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Winding Storybook Path */}
          <section
            aria-labelledby="world-path-heading"
            className="lg:col-span-7 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="world-path-heading"
                className="text-2xl font-display font-extrabold"
              >
                Adventure Map
              </h2>
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-surface border-2 border-outline">
                {Object.keys(learning.completed).length} /{" "}
                {LESSON_SEQUENCE.length} Lessons Done
              </span>
            </div>

            <div className="relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-10 top-8 bottom-8 w-0 border-l-[3px] border-dashed border-outline/45"
              />

              <ol className="relative space-y-4">
                {CURRICULUM_WORLDS.map((world, index) => {
                  const isSelected = world.id === selectedWorld.id;
                  const starsEarned = world.lessonIds.reduce(
                    (acc, id) => acc + (learning.completed[id] ?? 0),
                    0,
                  );
                  const starsTotal = world.lessonIds.length * 3;
                  const allDone = world.lessonIds.every((id) =>
                    Boolean(learning.completed[id]),
                  );
                  const anyUnlocked = world.lessonIds.some((id) =>
                    isLessonUnlocked(id, learning.completed),
                  );
                  const offsetClass = index % 2 === 1 ? "sm:ml-8" : "sm:mr-8";

                  return (
                    <li key={world.id} className={offsetClass}>
                      <button
                        type="button"
                        onClick={() => setSelectedWorldId(world.id)}
                        aria-pressed={isSelected}
                        className={`w-full text-left p-4 rounded-[var(--radius-lg)] border-[2.5px] border-outline storybook-btn cursor-pointer flex items-center justify-between gap-4 min-h-[82px] ${
                          isSelected
                            ? "bg-info-bg ring-2 ring-primary"
                            : anyUnlocked
                              ? "bg-surface"
                              : "bg-surface-alt"
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            aria-hidden="true"
                            className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl border-[2.5px] border-outline shadow-[var(--shadow-chunky-sm)] font-display font-extrabold text-xl shrink-0 ${
                              allDone
                                ? "bg-success text-success-fg"
                                : anyUnlocked
                                  ? "bg-primary text-primary-fg"
                                  : "bg-surface text-ink-muted"
                            }`}
                          >
                            {allDone ? (
                              <Check className="w-6 h-6 stroke-[3]" />
                            ) : anyUnlocked ? (
                              world.number
                            ) : (
                              <Lock className="w-5 h-5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display font-extrabold text-lg truncate">
                                World {world.number}: {world.title}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 text-xs font-extrabold rounded-full border-[1.5px] ${modeBadgeStyles[world.mode]}`}
                              >
                                {world.mode}
                              </span>
                            </div>
                            <p className="text-sm text-ink-muted truncate mt-0.5">
                              {world.theme}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="font-display font-extrabold text-sm">
                            {starsEarned}/{starsTotal} ★
                          </p>
                          <p className="text-xs font-extrabold text-ink-muted">
                            {allDone
                              ? "Replay Anytime"
                              : anyUnlocked
                                ? "Unlocked"
                                : `Locked (Need ≥ ${
                                    index > 0
                                      ? CURRICULUM_WORLDS[index - 1].lessonIds.length
                                      : 1
                                  } ★ in World ${
                                    index > 0
                                      ? CURRICULUM_WORLDS[index - 1].number
                                      : 1
                                  })`}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}

                {COMING_SOON_WORLDS.map((world, idx) => (
                  <li
                    key={world.id}
                    className={
                      (CURRICULUM_WORLDS.length + idx) % 2 === 1
                        ? "sm:ml-8"
                        : "sm:mr-8"
                    }
                  >
                    <div className="w-full text-left p-4 rounded-[var(--radius-lg)] border-[2.5px] border-outline bg-surface-alt flex items-center justify-between gap-4 min-h-[82px]">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className="inline-flex items-center justify-center w-12 h-12 rounded-2xl border-[2.5px] border-outline bg-surface text-ink-muted shrink-0"
                        >
                          <Lock className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display font-extrabold text-lg truncate">
                              World {world.number}: {world.title}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 text-xs font-extrabold rounded-full border-[1.5px] ${modeBadgeStyles[world.mode]}`}
                            >
                              {world.mode}
                            </span>
                          </div>
                          <p className="text-sm text-ink-muted truncate mt-0.5">
                            {world.theme}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-surface border border-outline shrink-0">
                        Phase 6
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Selected World Lesson List — solved & unlocked are clickable; locked show Lock! */}
          <aside aria-labelledby="world-detail-heading" className="lg:col-span-5">
            <Card key={selectedWorld.id} className="space-y-4 animate-pop-in">
              <div>
                <span
                  className={`inline-block px-2.5 py-0.5 text-xs font-extrabold rounded-full border-[1.5px] ${modeBadgeStyles[selectedWorld.mode]}`}
                >
                  World {selectedWorld.number} • {selectedWorld.mode}
                </span>
                <h2
                  id="world-detail-heading"
                  className="text-2xl font-display font-extrabold mt-1.5"
                >
                  {selectedWorld.title}
                </h2>
                <p className="text-sm text-ink-muted mt-0.5">
                  {selectedWorld.theme}
                </p>
              </div>

              <ul className="space-y-2.5" data-testid="world-lesson-list">
                {selectedWorld.lessonIds.map((lessonId) => {
                  const lesson = LESSONS_BY_ID[lessonId];
                  const earned = (learning.completed[lessonId] ?? 0) as
                    | 0
                    | 1
                    | 2
                    | 3;
                  const unlocked = isLessonUnlocked(lessonId, learning.completed);
                  const isDone = earned > 0;
                  const isNext = lessonId === nextLessonId;

                  if (!unlocked) {
                    const seqIdx = LESSON_SEQUENCE.indexOf(lessonId);
                    const prevLesson =
                      seqIdx > 0
                        ? LESSONS_BY_ID[LESSON_SEQUENCE[seqIdx - 1]]
                        : null;
                    return (
                      <li
                        key={lessonId}
                        className="w-full min-h-[60px] p-3.5 rounded-[var(--radius-md)] border-2 border-outline-subtle bg-surface-alt flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-extrabold text-sm truncate text-ink-muted">
                            {lesson.title}
                          </p>
                          <p className="text-xs font-semibold text-ink-muted">
                            {prevLesson
                              ? `Earn at least 1 ★ in "${prevLesson.title}" to unlock`
                              : "Earn at least 1 ★ in the previous lesson to unlock"}
                          </p>
                        </div>
                        <Lock
                          className="w-4 h-4 text-ink-muted shrink-0"
                          aria-label="Locked"
                        />
                      </li>
                    );
                  }

                  return (
                    <li key={lessonId}>
                      <Link
                        href={`/lesson/${lessonId}`}
                        className={`w-full min-h-[60px] p-3.5 rounded-[var(--radius-md)] border-2 flex items-center justify-between gap-3 transition-all hover:-translate-y-[1px] ${
                          isNext
                            ? "bg-info-bg border-primary shadow-[var(--shadow-chunky-sm)]"
                            : "bg-surface-alt border-outline-subtle hover:border-outline"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-extrabold text-sm truncate">
                            {lesson.title}
                          </p>
                          <p className="text-xs font-bold text-ink-muted inline-flex items-center gap-1 mt-0.5">
                            {isDone ? (
                              <>
                                <RotateCcw
                                  className="w-3 h-3"
                                  aria-hidden="true"
                                />
                                Completed — tap to review or replay
                              </>
                            ) : (
                              "Unlocked — tap to start!"
                            )}
                          </p>
                        </div>
                        <ProgressStars earned={earned} size="sm" />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <div className="pt-3 border-t-2 border-outline-subtle flex items-center justify-between gap-3">
                <span className="text-sm font-extrabold text-ink-muted">
                  Boss: {selectedWorld.bossProject}
                </span>
                {selectedWorldFirstUnlocked ? (
                  <Link
                    href={`/lesson/${selectedWorldFirstUnlocked}`}
                    className="inline-flex items-center justify-center min-h-[46px] px-5 rounded-[var(--radius-md)] bg-primary text-primary-fg font-display font-extrabold text-sm border-2 border-outline storybook-btn shrink-0"
                  >
                    Open Lesson
                  </Link>
                ) : (
                  <span className="text-xs font-extrabold px-3 py-1.5 rounded-full bg-surface-alt border-2 border-outline">
                    Locked
                  </span>
                )}
              </div>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}
