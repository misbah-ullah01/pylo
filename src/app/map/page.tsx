"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  Compass,
  Eye,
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
  getNextLessonId,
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
  "Vibe AI": "bg-violet text-violet-fg border-outline",
  "Data & AI": "bg-primary text-primary-fg border-outline",
};

export default function WorldMapPage() {
  const [learning, setLearning] = useState<ChildLearningState>(
    createEmptyLearningState,
  );
  const [loaded, setLoaded] = useState(false);
  const [canPreviewAll, setCanPreviewAll] = useState(false);
  const [selectedWorldId, setSelectedWorldId] = useState("w01");

  useEffect(() => {
    let active = true;
    fetch("/api/progress", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        setCanPreviewAll(Boolean(data?.canPreviewAll || data?.isAdmin));
        if (data?.authenticated && data.state) {
          setLearning({
            ...data.state,
            isAuthenticated: true,
          });
        } else {
          setLearning(loadLocalLearningState());
        }
        setLoaded(true);
      })
      .catch(() => {
        if (active) {
          setLearning(loadLocalLearningState());
          setLoaded(true);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const placementWorld = learning.placementWorld ?? 1;
  const nextLessonId = getNextLessonId(learning.completed, placementWorld);
  const nextLesson = LESSONS_BY_ID[nextLessonId] ?? LESSONS_BY_ID["w01-l01"];

  const selectedWorld =
    CURRICULUM_WORLDS.find((w) => w.id === selectedWorldId) ??
    CURRICULUM_WORLDS[0];

  // Fix B7: pick the exact next unlocked lesson inside the selected world!
  const selectedWorldNextLessonId =
    selectedWorld.lessonIds.find(
      (id) =>
        !learning.completed[id] &&
        (canPreviewAll || isLessonUnlocked(id, learning.completed, placementWorld)),
    ) ??
    selectedWorld.lessonIds.find(
      (id) =>
        canPreviewAll || isLessonUnlocked(id, learning.completed, placementWorld),
    ) ??
    null;

  const selectedWorldNextLesson = selectedWorldNextLessonId
    ? LESSONS_BY_ID[selectedWorldNextLessonId]
    : null;

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {!loaded ? (
          /* Fix B20: Skeleton prevents 0-star / lock flash while fetching progress */
          <Card className="animate-pulse space-y-4">
            <div className="h-7 w-56 rounded bg-surface-alt" />
            <div className="h-12 w-full rounded bg-surface-alt" />
          </Card>
        ) : (
          <Card
            tone="gold"
            className="flex flex-col md:flex-row md:items-center justify-between gap-5"
          >
            <div className="flex items-center gap-4">
              <ChildAvatar avatarId={learning.avatar} size={74} />
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-text">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  {learning.isAuthenticated
                    ? `Welcome, ${learning.name}!`
                    : "Start Your 13-World Python Adventure!"}
                </p>
                <h1 className="text-2xl sm:text-3xl font-display font-extrabold leading-tight">
                  Up Next: {nextLesson.title}
                </h1>
                <div className="flex flex-wrap items-center gap-2 mt-2 text-xs sm:text-sm font-extrabold">
                  <span
                    data-testid="map-stars-count"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-outline"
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
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-outline"
                  >
                    <Flame className="w-4 h-4 text-warm" aria-hidden="true" />
                    {learning.streakDays}-Day Streak
                  </span>
                  <span
                    data-testid="map-freeze-count"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-outline"
                  >
                    <Snowflake
                      className="w-4 h-4 text-primary"
                      aria-hidden="true"
                    />
                    {learning.freezesLeft}{" "}
                    {learning.freezesLeft === 1 ? "Freeze" : "Freezes"}
                  </span>
                  {canPreviewAll && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-info-bg border border-primary text-info-text">
                      <Eye className="w-3.5 h-3.5" />
                      Full Course Preview (All 66 Lessons Open)
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href={`/lesson/${nextLessonId}`}
                className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-2xl bg-primary text-primary-fg font-display font-extrabold text-base border-2 border-outline storybook-btn"
              >
                <Play className="w-5 h-5 fill-current" aria-hidden="true" />
                {learning.starsEarned === 0
                  ? "Start Lesson 1"
                  : "Continue Adventure"}
              </Link>
              <Link
                href="/placement"
                className="inline-flex items-center justify-center gap-1.5 min-h-[52px] px-4 rounded-2xl bg-surface text-ink font-display font-extrabold text-xs sm:text-sm border-2 border-outline storybook-btn"
              >
                <Compass className="w-4 h-4 text-primary" />
                Placement Check
              </Link>
            </div>
          </Card>
        )}

        {/* 13-World Map + Selected World Detail Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section
            aria-labelledby="world-path-heading"
            className="lg:col-span-7 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2
                id="world-path-heading"
                className="text-2xl font-display font-extrabold"
              >
                Adventure Map (13 Worlds)
              </h2>
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-surface border border-outline">
                {Object.keys(learning.completed).length} /{" "}
                {LESSON_SEQUENCE.length} Lessons Done
              </span>
            </div>

            <ol className="space-y-3">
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
                const anyUnlocked =
                  canPreviewAll ||
                  world.lessonIds.some((id) =>
                    isLessonUnlocked(id, learning.completed, placementWorld),
                  );

                return (
                  <li key={world.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedWorldId(world.id)}
                      aria-pressed={isSelected}
                      className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? "bg-info-bg border-primary shadow-sm"
                          : anyUnlocked
                            ? "bg-surface border-outline-subtle hover:border-outline"
                            : "bg-surface-alt border-outline-subtle opacity-90"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`inline-flex items-center justify-center w-11 h-11 rounded-xl border-2 border-outline font-display font-extrabold text-lg shrink-0 ${
                            allDone
                              ? "bg-success text-success-fg"
                              : anyUnlocked
                                ? "bg-primary text-primary-fg"
                                : "bg-surface text-ink-muted"
                          }`}
                        >
                          {allDone ? (
                            <Check className="w-5 h-5 stroke-[3]" />
                          ) : anyUnlocked ? (
                            world.number
                          ) : (
                            <Lock className="w-4 h-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-display font-extrabold text-base sm:text-lg truncate">
                              World {world.number}: {world.title}
                            </span>
                            <span
                              className={`px-2 py-0.5 text-[11px] font-extrabold rounded-full border ${modeBadgeStyles[world.mode]}`}
                            >
                              {world.mode}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-ink-muted truncate">
                            {world.theme}
                          </p>
                        </div>
                      </div>

                      {/* Fix B3: Unlock message matches the exact rule (finish previous World Boss!) */}
                      <div className="text-right shrink-0">
                        <p className="font-display font-extrabold text-xs sm:text-sm">
                          {starsEarned}/{starsTotal} ★
                        </p>
                        <p className="text-[11px] font-bold text-ink-muted">
                          {allDone
                            ? "Completed"
                            : anyUnlocked
                              ? "Unlocked"
                              : `Finish World ${index} Boss`}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Selected World Sticky Detail Panel */}
          <aside
            aria-labelledby="world-detail-heading"
            className="lg:col-span-5 lg:sticky lg:top-20"
          >
            <Card key={selectedWorld.id} className="space-y-4">
              <div>
                <span
                  className={`inline-block px-2.5 py-0.5 text-xs font-extrabold rounded-full border ${modeBadgeStyles[selectedWorld.mode]}`}
                >
                  World {selectedWorld.number} • {selectedWorld.mode} •{" "}
                  {selectedWorld.lessonIds.length} Lessons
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

              <ul className="space-y-2" data-testid="world-lesson-list">
                {selectedWorld.lessonIds.map((lessonId) => {
                  const lesson = LESSONS_BY_ID[lessonId];
                  const earned = (learning.completed[lessonId] ?? 0) as
                    | 0
                    | 1
                    | 2
                    | 3;
                  const unlocked =
                    canPreviewAll ||
                    isLessonUnlocked(
                      lessonId,
                      learning.completed,
                      placementWorld,
                    );
                  const isDone = earned > 0;
                  const isNext = lessonId === nextLessonId;

                  if (!unlocked) {
                    return (
                      <li
                        key={lessonId}
                        className="w-full min-h-[54px] p-3 rounded-xl border border-outline-subtle bg-surface-alt flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-extrabold text-sm truncate text-ink-muted">
                            {lesson.title}
                          </p>
                          <p className="text-[11px] font-semibold text-ink-muted">
                            Finish the previous lesson to unlock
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
                        className={`w-full min-h-[54px] p-3 rounded-xl border-2 flex items-center justify-between gap-3 transition-all hover:-translate-y-[1px] ${
                          isNext
                            ? "bg-info-bg border-primary"
                            : "bg-surface-alt border-outline-subtle hover:border-outline"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-extrabold text-sm truncate">
                            {lesson.title}
                          </p>
                          <p className="text-[11px] font-bold text-ink-muted inline-flex items-center gap-1">
                            {isDone ? (
                              <>
                                <RotateCcw className="w-3 h-3" />
                                Completed — tap to replay
                              </>
                            ) : (
                              "Unlocked — tap to open"
                            )}
                          </p>
                        </div>
                        <ProgressStars earned={earned} size="sm" />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* Fix B7: Button clearly labels and opens the next unlocked lesson in this world! */}
              <div className="pt-3 border-t border-outline-subtle flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-extrabold text-ink-muted">
                  Boss: {selectedWorld.bossProject}
                </span>
                {selectedWorldNextLesson ? (
                  <Link
                    href={`/lesson/${selectedWorldNextLesson.id}`}
                    className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-xl bg-primary text-primary-fg font-display font-extrabold text-xs sm:text-sm border-2 border-outline storybook-btn shrink-0"
                  >
                    Open: {selectedWorldNextLesson.title.slice(0, 22)}
                    {selectedWorldNextLesson.title.length > 22 ? "..." : ""}
                  </Link>
                ) : (
                  <span className="text-xs font-extrabold px-3 py-1.5 rounded-full bg-surface-alt border border-outline">
                    Finish World {selectedWorld.number - 1} Boss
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
