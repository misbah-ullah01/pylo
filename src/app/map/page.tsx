"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Flame, Lock, Play, Snowflake, Sparkles, Star } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Card } from "@/components/ui/Card";
import { PipMascot } from "@/components/ui/PipMascot";
import { ProgressStars } from "@/components/ui/ProgressStars";
import { sampleWorlds } from "@/data/sampleData";

const modeBadgeStyles: Record<string, string> = {
  Blocks: "bg-success-bg text-ink border-outline",
  Bridge: "bg-gold-bg text-gold-text border-outline",
  Python: "bg-info-bg text-info-text border-outline",
  AI: "bg-violet text-violet-fg border-outline",
};

export default function WorldMapPage() {
  const [selectedWorldId, setSelectedWorldId] = useState("w02");
  const selectedWorld =
    sampleWorlds.find((w) => w.id === selectedWorldId) ?? sampleWorlds[1];

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-7">
        {/* Child Status Banner + Single Clear Next Action */}
        <Card
          tone="gold"
          className="relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-5"
        >
          <div className="flex items-center gap-4">
            <PipMascot expression="happy" size={82} animate />
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-text">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Welcome back, Amina!
              </p>
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold leading-tight">
                World 2: Loop Jungle
              </h1>
              <div className="flex flex-wrap items-center gap-2.5 mt-2 text-sm font-extrabold">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border-2 border-outline shadow-[var(--shadow-chunky-sm)]">
                  <Star className="w-4 h-4 text-gold fill-gold" aria-hidden="true" />
                  16 Stars
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border-2 border-outline shadow-[var(--shadow-chunky-sm)]">
                  <Flame className="w-4 h-4 text-warm" aria-hidden="true" />
                  4-Day Streak
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface border-2 border-outline shadow-[var(--shadow-chunky-sm)]">
                  <Snowflake className="w-4 h-4 text-primary" aria-hidden="true" />
                  1 Freeze Ready
                </span>
              </div>
            </div>
          </div>

          <Link
            href="/lesson/sample"
            className="inline-flex items-center justify-center gap-2.5 min-h-[56px] px-7 py-3 rounded-[var(--radius-lg)] bg-primary text-primary-fg font-display font-extrabold text-lg border-[2.5px] border-outline storybook-btn animate-pulse-ring shrink-0"
          >
            <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            Continue Adventure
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
              <h2 id="world-path-heading" className="text-2xl font-display font-extrabold">
                Adventure Map
              </h2>
              <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-surface border-2 border-outline">
                5 of 13 Worlds Previewed
              </span>
            </div>

            <div className="relative">
              {/* Dashed storybook trail connecting the world nodes */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-10 top-8 bottom-8 w-0 border-l-[3px] border-dashed border-outline/45"
              />

              <ol className="relative space-y-4">
                {sampleWorlds.map((world, index) => {
                  const isSelected = world.id === selectedWorld.id;
                  const isLocked = world.status === "locked";
                  const isDone = world.status === "done";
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
                            : isLocked
                              ? "bg-surface-alt"
                              : "bg-surface"
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            aria-hidden="true"
                            className={`inline-flex items-center justify-center w-12 h-12 rounded-2xl border-[2.5px] border-outline shadow-[var(--shadow-chunky-sm)] font-display font-extrabold text-xl shrink-0 ${
                              isDone
                                ? "bg-success text-success-fg"
                                : world.status === "current"
                                  ? "bg-primary text-primary-fg"
                                  : "bg-surface text-ink-muted"
                            }`}
                          >
                            {isDone ? (
                              <Check className="w-6 h-6 stroke-[3]" />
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
                            {world.starsEarned}/{world.starsTotal} ★
                          </p>
                          <p className="text-xs font-extrabold text-ink-muted">
                            {isDone ? "Completed" : isLocked ? "Locked" : "Up Next"}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          {/* Selected World Details */}
          <aside aria-labelledby="world-detail-heading" className="lg:col-span-5">
            <Card key={selectedWorld.id} className="space-y-4 animate-pop-in">
              <div className="flex items-start justify-between gap-3">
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
              </div>

              <ul className="space-y-2.5">
                {selectedWorld.lessons.map((lesson) => (
                  <li
                    key={lesson.id}
                    className={`p-3.5 rounded-[var(--radius-md)] border-2 flex items-center justify-between gap-3 transition-colors ${
                      lesson.status === "current"
                        ? "bg-info-bg border-primary"
                        : "bg-surface-alt border-outline-subtle"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-extrabold text-sm truncate">
                        {lesson.title}
                      </p>
                      <p className="text-xs font-semibold text-ink-muted">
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

              <div className="pt-3 border-t-2 border-outline-subtle flex items-center justify-between gap-3">
                <span className="text-sm font-extrabold text-ink-muted">
                  Boss: {selectedWorld.bossProject}
                </span>
                {selectedWorld.status !== "locked" ? (
                  <Link
                    href="/lesson/sample"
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
