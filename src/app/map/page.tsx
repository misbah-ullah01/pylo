"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Flame, Lock, Play, Snowflake, Star } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Card } from "@/components/ui/Card";
import { PipMascot } from "@/components/ui/PipMascot";
import { ProgressStars } from "@/components/ui/ProgressStars";
import { sampleWorlds } from "@/data/sampleData";

export default function WorldMapPage() {
  const [selectedWorldId, setSelectedWorldId] = useState("w02");
  const selectedWorld =
    sampleWorlds.find((w) => w.id === selectedWorldId) ?? sampleWorlds[1];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Child Status Bar + Single Clear Next Action */}
        <Card
          tone="gold"
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <PipMascot expression="happy" size={72} animate />
            <div>
              <p className="text-sm font-extrabold uppercase tracking-wider text-gold-text">
                Welcome back, Amina!
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
                World 2: Loop Jungle
              </h1>
              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm font-bold">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface border-2 border-outline">
                  <Star className="w-4 h-4 text-gold fill-gold" aria-hidden="true" />
                  16 Stars
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface border-2 border-outline">
                  <Flame className="w-4 h-4 text-warm" aria-hidden="true" />
                  4-Day Streak
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface border-2 border-outline">
                  <Snowflake className="w-4 h-4 text-primary" aria-hidden="true" />
                  1 Freeze Ready
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/lesson/sample"
            className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 py-3 rounded-[var(--radius-lg)] bg-primary text-primary-fg font-display font-extrabold text-lg border-[2.5px] border-outline shadow-[var(--shadow-chunky)] hover:bg-primary-hover shrink-0"
          >
            <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            Continue Adventure
          </Link>
        </Card>

        {/* Map + World Detail Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Winding Storybook Path */}
          <section
            aria-labelledby="world-path-heading"
            className="lg:col-span-7 space-y-4"
          >
            <h2 id="world-path-heading" className="text-2xl font-display font-extrabold">
              Adventure Map
            </h2>

            <ol className="space-y-3">
              {sampleWorlds.map((world, index) => {
                const isSelected = world.id === selectedWorld.id;
                const isLocked = world.status === "locked";
                const isDone = world.status === "done";
                const offsetClass =
                  index % 2 === 1 ? "sm:ml-8" : "sm:mr-8";

                return (
                  <li key={world.id} className={offsetClass}>
                    <button
                      type="button"
                      onClick={() => setSelectedWorldId(world.id)}
                      aria-pressed={isSelected}
                      className={`w-full text-left p-4 rounded-[var(--radius-lg)] border-[2.5px] border-outline shadow-[var(--shadow-chunky)] transition-transform active:translate-y-[2px] cursor-pointer flex items-center justify-between gap-4 min-h-[76px] ${
                        isSelected
                          ? "bg-info-bg ring-2 ring-primary"
                          : isLocked
                            ? "bg-surface-alt opacity-90"
                            : "bg-surface hover:bg-surface-alt"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span
                          aria-hidden="true"
                          className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl border-2 border-outline font-display font-extrabold text-lg shrink-0 ${
                            isDone
                              ? "bg-success text-success-fg"
                              : world.status === "current"
                                ? "bg-primary text-primary-fg"
                                : "bg-surface text-ink-muted"
                          }`}
                        >
                          {isDone ? (
                            <Check className="w-6 h-6" />
                          ) : isLocked ? (
                            <Lock className="w-5 h-5" />
                          ) : (
                            world.number
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display font-extrabold text-lg truncate">
                              World {world.number}: {world.title}
                            </span>
                            <span className="px-2 py-0.5 text-xs font-extrabold rounded-full bg-surface border border-outline">
                              {world.mode}
                            </span>
                          </div>
                          <p className="text-sm text-ink-muted truncate">
                            {world.theme}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-display font-bold text-sm">
                          {world.starsEarned}/{world.starsTotal} ★
                        </p>
                        <p className="text-xs font-bold text-ink-muted">
                          {isDone ? "Completed" : isLocked ? "Locked" : "Up Next"}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Selected World Details */}
          <aside aria-labelledby="world-detail-heading" className="lg:col-span-5">
            <Card className="space-y-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                  World {selectedWorld.number} • {selectedWorld.mode}
                </p>
                <h2
                  id="world-detail-heading"
                  className="text-2xl font-display font-extrabold mt-0.5"
                >
                  {selectedWorld.title}
                </h2>
                <p className="text-sm text-ink-muted mt-1">{selectedWorld.theme}</p>
              </div>

              <ul className="space-y-2.5">
                {selectedWorld.lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className="p-3 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline-subtle flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate">{lesson.title}</p>
                      <p className="text-xs text-ink-muted">
                        {lesson.status === "done"
                          ? "Passed"
                          : lesson.status === "current"
                            ? "Ready to play"
                            : "Finish previous stop to unlock"}
                      </p>
                    </div>
                    {lesson.status === "locked" ? (
                      <Lock
                        className="w-4 h-4 text-ink-muted shrink-0"
                        aria-label="Locked"
                      />
                    ) : (
                      <ProgressStars earned={lesson.stars} size="sm" />
                    )}
                  </li>
                ))}
              </ul>

              <div className="pt-2 border-t-2 border-outline-subtle flex items-center justify-between gap-3">
                <span className="text-sm font-bold text-ink-muted">
                  Boss: {selectedWorld.bossProject}
                </span>
                {selectedWorld.status !== "locked" ? (
                  <Link
                    href="/lesson/sample"
                    className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[var(--radius-md)] bg-primary text-primary-fg font-display font-bold text-sm border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
                  >
                    Open Lesson
                  </Link>
                ) : (
                  <span className="text-xs font-extrabold px-3 py-1.5 rounded-full bg-surface-alt border border-outline">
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
