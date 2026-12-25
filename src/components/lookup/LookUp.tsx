"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AppHeader } from "@/components/ui/AppHeader";
import { LESSONS_BY_ID, isLessonUnlocked } from "@/data/curriculum";
import { GLOSSARY } from "@/data/glossary";
import { useLearningState } from "@/lib/progress/useLearningState";

/** A short reference for learners who forgot how something is written. */
export function LookUp() {
  const [find, setFind] = useState("");
  const { learning, canPreviewAll } = useLearningState();
  const wanted = find.trim().toLowerCase();
  const groups = GLOSSARY.map((g) => ({
    ...g,
    entries: g.entries.filter((e) => `${e.term} ${e.what} ${g.group}`.toLowerCase().includes(wanted)),
  })).filter((g) => g.entries.length > 0);

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-16 space-y-10">
        <div className="space-y-4">
          <h1 className="text-3xl sm:text-4xl font-display font-extrabold">Look it up</h1>
          <p className="text-lg text-ink-muted">Forgot how something is written? Find it here.</p>
          <input
            type="search"
            value={find}
            onChange={(e) => setFind(e.target.value)}
            aria-label="Find a word"
            placeholder="Try: remainder, list, repeat"
            className="w-full min-h-[48px] px-4 rounded-[var(--radius-md)] border border-outline bg-surface text-lg text-ink"
          />
        </div>

        {groups.length === 0 && (
          <p role="status" className="text-lg">
            Nothing found for &ldquo;{find}&rdquo;. Try a shorter word.
          </p>
        )}

        {groups.map((g) => (
          <section key={g.group} className="space-y-2">
            <h2 className="font-display font-bold text-2xl">{g.group}</h2>
            <ul className="divide-y divide-outline-subtle border-y border-outline-subtle">
              {g.entries.map((e) => {
                const lesson = LESSONS_BY_ID[e.lessonId];
                const open =
                  canPreviewAll || isLessonUnlocked(lesson.id, learning.completed, learning.placementWorld ?? 1);
                return (
                  <li key={e.term} className="py-5 grid gap-3 items-start sm:grid-cols-2 sm:gap-6">
                    <div className="space-y-1">
                      <h3 className="font-mono font-bold text-lg">{e.term}</h3>
                      <p>{e.what}</p>
                      <p className="text-ink-muted">
                        {open ? (
                          <Link href={`/lesson/${lesson.id}`} className="inline-flex items-center min-h-[44px] text-primary font-bold hover:underline">
                            {lesson.title}
                          </Link>
                        ) : (
                          <span className="inline-flex items-center min-h-[44px]">
                            Later: World {lesson.worldNumber}, {lesson.title}
                          </span>
                        )}
                      </p>
                    </div>
                    <pre className="px-4 py-3 rounded-[var(--radius-md)] border border-outline-subtle bg-surface font-mono text-base whitespace-pre-wrap [overflow-wrap:anywhere]">
                      {e.example}
                    </pre>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}
