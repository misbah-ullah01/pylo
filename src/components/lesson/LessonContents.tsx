"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ChevronDown, Lock, Search } from "lucide-react";
import { CURRICULUM_WORLDS, LESSONS_BY_ID } from "@/data/curriculum";
import type { LessonData } from "@/data/curriculumTypes";

interface StepLink {
  id: string;
  label: string;
  active: boolean;
  done: boolean;
  /** Why it can't be opened yet, or null. */
  locked: string | null;
}

interface LessonContentsProps {
  lesson: LessonData;
  completed: Record<string, number>;
  steps: StepLink[];
  onStep: (id: string) => void;
  canOpen: (lessonId: string) => boolean;
}

/** Side bar: this world's lessons, with the steps of the open lesson under it. The only step menu. */
export function LessonContents({ lesson, completed, steps, onStep, canOpen }: LessonContentsProps) {
  const [open, setOpen] = useState(false);
  const world = CURRICULUM_WORLDS.find((w) => w.id === lesson.worldId)!;
  const current = steps.find((s) => s.active);

  return (
    <nav
      aria-label="Lesson contents"
      className="sticky top-0 z-30 -mx-4 sm:-mx-6 lg:mx-0 bg-canvas border-b lg:border-0 border-outline-subtle lg:self-start lg:max-h-screen lg:overflow-y-auto lg:[scrollbar-width:thin] lg:py-10"
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls="lesson-contents"
        onClick={() => setOpen(!open)}
        className="lg:hidden w-full min-h-[52px] px-4 sm:px-6 flex items-center justify-between gap-3 cursor-pointer"
      >
        <span>
          <span className="text-ink-muted">{lesson.orderLabel}: </span>
          <strong>{current?.label}</strong>
        </span>
        <span className="inline-flex items-center gap-1.5 text-primary font-bold">
          Contents
          <ChevronDown className={`w-5 h-5 ${open ? "rotate-180" : ""}`} aria-hidden="true" />
        </span>
      </button>

      <div
        id="lesson-contents"
        className={`${open ? "" : "hidden"} lg:block px-4 sm:px-6 lg:px-0 pb-4 lg:pb-0 max-h-[70vh] lg:max-h-none overflow-y-auto`}
      >
        <Link href="/map" className="inline-flex items-center gap-1.5 min-h-[44px] text-ink-muted hover:text-ink">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          All worlds
        </Link>
        <p className="font-display font-bold text-lg mt-1 mb-2">
          {world.number}. {world.title}
        </p>
        <ol className="space-y-0.5">
          {world.lessonIds.map((id, i) => {
            const here = id === lesson.id;
            const row = "min-h-[44px] px-3 py-2 rounded-[var(--radius-md)] flex items-center gap-2.5 leading-snug";
            const mark = completed[id] ? (
              <Check className="w-4 h-4 shrink-0 text-success" aria-label="Done" />
            ) : (
              <span className="w-4 shrink-0 text-center text-ink-muted" aria-hidden="true">
                {i + 1}
              </span>
            );
            if (here) {
              return (
                <li key={id}>
                  <p aria-current="page" className={`${row} font-bold`}>
                    {mark}
                    {LESSONS_BY_ID[id].title}
                  </p>
                  <ol aria-label="Steps in this lesson" className="ml-5 mb-2 border-l-2 border-outline-subtle">
                    {steps.map((s) => (
                      <li key={s.id}>
                        <button
                          type="button"
                          disabled={s.locked !== null}
                          aria-current={s.active ? "step" : undefined}
                          onClick={() => {
                            setOpen(false);
                            onStep(s.id);
                          }}
                          className={`w-full min-h-[44px] -ml-0.5 pl-4 pr-3 border-l-4 text-left flex items-center justify-between gap-2 rounded-r-[var(--radius-md)] ${
                            s.active
                              ? "border-primary bg-success-bg font-bold text-ink"
                              : s.locked
                                ? "border-transparent text-ink-muted cursor-not-allowed"
                                : "border-transparent text-ink hover:bg-surface-alt cursor-pointer"
                          }`}
                        >
                          {s.label}
                          {s.locked ? (
                            <Lock className="w-4 h-4 shrink-0" aria-label="Locked" />
                          ) : s.done ? (
                            <Check className="w-4 h-4 shrink-0 text-success" aria-label="Done" />
                          ) : null}
                        </button>
                      </li>
                    ))}
                  </ol>
                </li>
              );
            }
            return (
              <li key={id}>
                {canOpen(id) ? (
                  <Link href={`/lesson/${id}`} className={`${row} text-ink hover:bg-surface-alt`}>
                    {mark}
                    {LESSONS_BY_ID[id].title}
                  </Link>
                ) : (
                  <p className={`${row} text-ink-muted`}>
                    <Lock className="w-4 h-4 shrink-0" aria-label="Locked" />
                    {LESSONS_BY_ID[id].title}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
        {/* A new tab, so a half-finished program is never lost. */}
        <Link
          href="/lookup"
          target="_blank"
          className="mt-3 inline-flex items-center gap-2 min-h-[44px] px-3 text-primary font-bold hover:underline"
        >
          <Search className="w-4 h-4" aria-hidden="true" />
          Look up a word
          <span className="sr-only">(opens a new tab)</span>
        </Link>
      </div>
    </nav>
  );
}
