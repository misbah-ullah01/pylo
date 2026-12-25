"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown, Eye, Lock, Star } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { ChildAvatar } from "@/components/ui/ChildAvatar";
import { CodeWindow } from "@/components/ui/CodeWindow";
import { ProgressStars } from "@/components/ui/ProgressStars";
import { linkPlain, linkSolid } from "@/components/ui/linkStyles";
import {
  ALL_LESSONS,
  CURRICULUM_WORLDS,
  LESSONS_BY_ID,
  LESSON_SEQUENCE,
  getNextLessonId,
  isLessonUnlocked,
} from "@/data/curriculum";
import type { WorldIntro } from "@/data/lectureTypes";
import { useLearningState } from "@/lib/progress/useLearningState";

interface WorldMapProps {
  questions: Record<string, string>;
  intros: Record<string, WorldIntro>;
}

export function WorldMap({ questions, intros }: WorldMapProps) {
  const { learning, loaded, canPreviewAll } = useLearningState();
  // undefined: not chosen yet, so the world holding the next lesson is open.
  const [chosenWorld, setChosenWorld] = useState<string | null | undefined>(undefined);

  const placementWorld = learning.placementWorld ?? 1;
  const nextLessonId = getNextLessonId(learning.completed, placementWorld);
  const nextLesson = LESSONS_BY_ID[nextLessonId] ?? LESSONS_BY_ID["w01-l01"];
  const openWorld = chosenWorld === undefined ? nextLesson.worldId : chosenWorld;
  const doneCount = Object.keys(learning.completed).length;

  const isOpenLesson = (id: string) =>
    canPreviewAll || isLessonUnlocked(id, learning.completed, placementWorld);

  // After choosing a world, keep its heading in view when the one above it folds away.
  useEffect(() => {
    if (chosenWorld) {
      document.getElementById(`world-${chosenWorld}`)?.scrollIntoView({ block: "nearest" });
    }
  }, [chosenWorld]);

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-12 pb-16 space-y-10">
        {!loaded ? (
          <div className="animate-pulse space-y-4" aria-hidden="true">
            <div className="h-9 w-72 rounded bg-surface-alt" />
            <div className="h-28 w-full rounded bg-surface-alt" />
          </div>
        ) : (
          <section aria-labelledby="map-heading" className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {learning.isAuthenticated && <ChildAvatar avatarId={learning.avatar} size={64} />}
                <div>
                  <h1 id="map-heading" className="text-3xl sm:text-4xl font-display font-extrabold">
                    Lessons
                  </h1>
                  <p className="text-ink-muted text-lg">
                    {learning.isAuthenticated ? `Welcome, ${learning.name}. ` : ""}
                    {doneCount} of {LESSON_SEQUENCE.length} lessons done.
                  </p>
                </div>
              </div>
              <p data-testid="map-stars-count" className="inline-flex items-center gap-1.5 text-lg">
                <Star className="w-6 h-6 text-gold fill-gold" aria-hidden="true" />
                {learning.starsEarned} {learning.starsEarned === 1 ? "Star" : "Stars"}
              </p>
            </div>

            <CodeWindow file="next_lesson.py">
              <div className="p-5 sm:p-7 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-2 max-w-[46ch]">
                  <p className="font-mono text-lg text-chalk-comment">
                    <span aria-hidden="true"># </span>Up next: {nextLesson.title}
                  </p>
                  <p className="font-display text-2xl sm:text-3xl leading-tight text-balance">
                    {questions[nextLesson.id]}
                  </p>
                </div>
                <Link
                  href={`/lesson/${nextLesson.id}`}
                  className="storybook-btn inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-[var(--radius-md)] bg-chalk-yellow text-[#10293a] font-display font-bold shrink-0"
                >
                  {doneCount === 0 ? "Start this lesson" : "Continue"}
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Link>
              </div>
            </CodeWindow>

            {canPreviewAll && (
              <p className="inline-flex items-center gap-2 text-info-text">
                <Eye className="w-5 h-5" aria-hidden="true" />
                Preview is on, so all {ALL_LESSONS.length} lessons are open to you.
              </p>
            )}
          </section>
        )}

        <section aria-labelledby="worlds-heading" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 id="worlds-heading" className="text-2xl font-display font-bold">
              {CURRICULUM_WORLDS.length} worlds
            </h2>
            <div className="flex flex-wrap gap-3">
              <Link href="/lookup" className={linkPlain}>
                Look up a word
              </Link>
              <Link href="/placement" className={linkPlain}>
                I already know some
              </Link>
            </div>
          </div>

          <ol className="border-t border-outline-subtle">
            {CURRICULUM_WORLDS.map((world) => {
              const isOpen = world.id === openWorld;
              const done = world.lessonIds.filter((id) => learning.completed[id]).length;
              const allDone = done === world.lessonIds.length;
              const unlocked = world.lessonIds.some(isOpenLesson);
              const intro = intros[world.id];

              return (
                <li key={world.id} id={`world-${world.id}`} className="border-b border-outline-subtle scroll-mt-20">
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`world-panel-${world.id}`}
                      onClick={() => setChosenWorld(isOpen ? null : world.id)}
                      className="w-full min-h-[68px] py-3 flex items-center gap-4 text-left cursor-pointer hover:bg-surface-alt/60"
                    >
                      <span
                        aria-hidden="true"
                        className={`w-11 h-11 shrink-0 rounded-[var(--radius-md)] inline-flex items-center justify-center font-display text-xl border ${
                          allDone
                            ? "bg-success text-success-fg border-success"
                            : unlocked
                              ? "bg-board text-chalk-yellow border-board"
                              : "text-ink-muted border-outline"
                        }`}
                      >
                        {allDone ? <Check className="w-5 h-5" strokeWidth={3} /> : world.number}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-xl leading-tight">
                          <span className="sr-only">World {world.number}: </span>
                          {world.title}
                        </span>
                      </span>
                      <span className="font-sans font-normal tracking-normal text-ink-muted text-right shrink-0">
                        {unlocked ? `${done} of ${world.lessonIds.length}` : "Locked"}
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`w-5 h-5 mr-1 shrink-0 text-ink-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      id={`world-panel-${world.id}`}
                      className="pb-8 pt-2 sm:pl-[60px] grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]"
                    >
                      <dl className="space-y-4 text-lg">
                        <div>
                          <dt className="font-bold">Why now?</dt>
                          <dd className="text-ink-muted">{intro.whyHere}</dd>
                        </div>
                        <div>
                          <dt className="font-bold">After this world</dt>
                          <dd className="text-ink-muted">{intro.afterwards}</dd>
                        </div>
                      </dl>

                      <ol data-testid="world-lesson-list" className="space-y-2">
                        {world.lessonIds.map((id) => {
                          const lesson = LESSONS_BY_ID[id];
                          const open = isOpenLesson(id);
                          const body = (
                            <>
                              <span className="min-w-0 font-bold text-lg leading-snug">{lesson.title}</span>
                              {open ? (
                                <ProgressStars
                                  earned={(learning.completed[id] ?? 0) as 0 | 1 | 2 | 3}
                                  size="sm"
                                  className="shrink-0"
                                />
                              ) : (
                                <Lock className="w-5 h-5 text-ink-muted shrink-0" aria-label="Locked until the lesson before it is done" />
                              )}
                            </>
                          );
                          const row =
                            "min-h-[60px] px-4 py-3 rounded-[var(--radius-md)] border flex items-center justify-between gap-4";
                          return (
                            <li key={id}>
                              {open ? (
                                <Link
                                  href={`/lesson/${id}`}
                                  className={`${row} bg-surface hover:border-primary ${
                                    id === nextLesson.id ? "border-primary" : "border-outline-subtle"
                                  }`}
                                >
                                  {body}
                                </Link>
                              ) : (
                                <div className={`${row} border-outline-subtle border-dashed`}>{body}</div>
                              )}
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        {!learning.isAuthenticated && loaded && (
          <p className="text-lg text-ink-muted flex flex-wrap items-center gap-4">
            Your progress is saved in this browser only.
            <Link href="/signup?mode=signup" className={linkSolid}>
              Create a free account to keep it
            </Link>
          </p>
        )}
      </main>
    </div>
  );
}
