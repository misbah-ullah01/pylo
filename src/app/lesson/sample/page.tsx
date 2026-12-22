"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Square,
  XCircle,
} from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PipMascot, type PipExpression } from "@/components/ui/PipMascot";
import { ProgressStars } from "@/components/ui/ProgressStars";
import { CodeEditor } from "@/components/playground/CodeEditor";
import { InteractiveConsole } from "@/components/playground/InteractiveConsole";
import {
  clearDraft,
  loadDraft,
  pruneExpiredDrafts,
  saveDraft,
} from "@/lib/playground/draftStorage";
import type { ExerciseTestCase } from "@/lib/playground/types";
import { usePyodideRunner } from "@/lib/playground/usePyodideRunner";

// Worked example exercise from docs/BRIEF.md Section G (w05-m02-e03)
const SAMPLE_EXERCISE = {
  id: "w05-m02-e03",
  title: "Mango Market Math",
  goal: "Read the price of one mango, then how many mangoes. Print the total. Leave input() empty so extra prompt text is not printed.",
  starter: "price = input()\ncount = input()\n",
  tests: [
    { stdin: "20\n3\n", stdout: "60\n", hidden: false },
    { stdin: "7\n5\n", stdout: "35\n", hidden: true },
    { stdin: "50\n0\n", stdout: "0\n", hidden: true },
  ] satisfies ExerciseTestCase[],
  hints: [
    "What kind of thing does input() give you: text or a number?",
    'int() turns the text "20" into the number 20.',
    "For pens: price = int(input()). Do the same for the count, then use *.",
  ],
};

const DRAFT_SCOPE = `lesson:${SAMPLE_EXERCISE.id}`;

export default function SampleLessonPage() {
  const [code, setCode] = useState(SAMPLE_EXERCISE.starter);
  const [hintIndex, setHintIndex] = useState(0);
  const [mobileTab, setMobileTab] = useState("code");

  const { state: runner, runCode, checkCode, stop, submitInput, clearOutput } =
    usePyodideRunner();

  useEffect(() => {
    pruneExpiredDrafts();
    const saved = loadDraft(DRAFT_SCOPE);
    if (saved !== null) {
      setCode(saved);
    }
  }, []);

  const handleCodeChange = (next: string) => {
    setCode(next);
    saveDraft(DRAFT_SCOPE, next);
  };

  const isBusy =
    runner.status === "running" || runner.status === "waiting-input";

  const pipExpression: PipExpression = runner.allPassed
    ? "cheering"
    : runner.error
      ? "encouraging"
      : hintIndex > 0
        ? "thinking"
        : "happy";

  const starsEarned: 0 | 1 | 2 | 3 = runner.allPassed
    ? hintIndex === 0
      ? 3
      : 2
    : 0;

  const taskPanel = (
    <div className="space-y-4">
      <Card
        tone={runner.allPassed ? "gold" : "info"}
        className="flex items-start gap-4"
      >
        <PipMascot expression={pipExpression} size={78} animate />
        <div className="space-y-1.5 min-w-0">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-info-text">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Pip says
          </p>
          <p className="text-sm sm:text-base font-bold text-ink leading-snug">
            {runner.allPassed
              ? `Woohoo! All ${SAMPLE_EXERCISE.tests.length} mango shop tests passed! You earned ${starsEarned} stars!`
              : runner.error
                ? runner.error.friendlyMessage
                : hintIndex > 0
                  ? SAMPLE_EXERCISE.hints[hintIndex - 1]
                  : SAMPLE_EXERCISE.goal}
          </p>
          <p className="text-xs font-semibold text-ink-muted">
            Tip: Leave <code>input()</code> empty so extra words are not printed.
          </p>
        </div>
      </Card>

      <Card className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-display font-extrabold">Exercise Checks</h2>
          <ProgressStars earned={starsEarned} size="sm" />
        </div>

        <ul className="space-y-2 text-sm" data-testid="exercise-test-list">
          {SAMPLE_EXERCISE.tests.map((tc, idx) => {
            const res = runner.testResults?.[idx];
            const passed = res?.passed === true;
            const failed = res?.passed === false;

            return (
              <li
                key={idx}
                data-testid={`test-case-${idx}`}
                className={`flex items-center justify-between gap-2 p-3 rounded-[var(--radius-sm)] border-2 transition-colors ${
                  passed
                    ? "bg-success-bg border-success"
                    : failed
                      ? "bg-danger-bg border-danger"
                      : "bg-surface-alt border-outline-subtle"
                }`}
              >
                <div className="min-w-0">
                  {tc.hidden ? (
                    <span className="font-bold text-xs">
                      Hidden test {idx}
                    </span>
                  ) : (
                    <span className="font-mono text-xs font-bold">
                      Input: 20, 3 → Expected: 60
                    </span>
                  )}
                  {!tc.hidden && failed && res?.actual !== undefined && (
                    <p className="text-xs font-mono text-ink mt-1">
                      Got: {JSON.stringify(res.actual.trim())}
                    </p>
                  )}
                </div>

                {passed ? (
                  <CheckCircle2
                    className="w-5 h-5 text-success shrink-0"
                    aria-label="Passed"
                  />
                ) : failed ? (
                  <XCircle
                    className="w-5 h-5 text-danger shrink-0"
                    aria-label="Failed"
                  />
                ) : tc.hidden ? (
                  <Lock
                    className="w-4 h-4 text-ink-muted shrink-0"
                    aria-label="Hidden test"
                  />
                ) : (
                  <CheckCircle2
                    className="w-5 h-5 text-ink-muted shrink-0"
                    aria-label="Not run yet"
                  />
                )}
              </li>
            );
          })}
        </ul>

        <Button
          variant="secondary"
          className="w-full"
          onClick={() =>
            setHintIndex((prev) =>
              Math.min(prev + 1, SAMPLE_EXERCISE.hints.length),
            )
          }
          disabled={hintIndex >= SAMPLE_EXERCISE.hints.length}
        >
          <Lightbulb className="w-4 h-4 text-gold" aria-hidden="true" />
          {hintIndex === 0
            ? "Need a Hint? (0/3)"
            : hintIndex < SAMPLE_EXERCISE.hints.length
              ? `Show Next Hint (${hintIndex}/3)`
              : "All 3 Hints Shown"}
        </Button>
      </Card>
    </div>
  );

  const editorPanel = (
    <div className="space-y-4">
      <Card padded={false} className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-surface-alt border-b-2 border-outline">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-danger border border-outline" />
              <span className="w-3 h-3 rounded-full bg-gold border border-outline" />
              <span className="w-3 h-3 rounded-full bg-success border border-outline" />
            </span>
            <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded-full bg-surface border border-outline">
              mango_shop.py
            </span>
          </div>
          <span className="text-xs font-extrabold text-ink-muted">
            Draft saved locally for 30 days
          </span>
        </div>

        <CodeEditor
          value={code}
          onChange={handleCodeChange}
          errorLine={runner.error?.lineNumber ?? null}
          ariaLabel="Lesson Python editor"
          minHeight="220px"
        />

        <div className="p-3.5 bg-surface border-t-2 border-outline flex flex-wrap gap-2.5">
          <Button
            variant="success"
            onClick={() => checkCode(code, SAMPLE_EXERCISE.tests)}
            disabled={runner.status === "loading" || isBusy}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            Check Solution
          </Button>
          <Button
            variant="primary"
            onClick={() => runCode(code)}
            disabled={runner.status === "loading" || isBusy}
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            Run Interactively
          </Button>
          <Button variant="danger" onClick={stop} disabled={!isBusy}>
            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
            Stop
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              clearDraft(DRAFT_SCOPE);
              setCode(SAMPLE_EXERCISE.starter);
              clearOutput();
            }}
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Reset
          </Button>
        </div>
      </Card>

      <InteractiveConsole runner={runner} onSubmitInput={submitInput} />
    </div>
  );

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/map"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-[var(--radius-md)] bg-surface border-2 border-outline storybook-btn font-display font-extrabold text-sm"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Map
            </Link>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                World 5 • Step 7 of 8 (Make)
              </p>
              <h1 className="text-xl sm:text-2xl font-display font-extrabold">
                {SAMPLE_EXERCISE.title}
              </h1>
            </div>
          </div>

          <div
            role="progressbar"
            aria-label="Lesson progress"
            aria-valuenow={7}
            aria-valuemin={1}
            aria-valuemax={8}
            className="flex items-center gap-1.5 p-2 rounded-full bg-surface border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
              <span
                key={step}
                className={`h-3 w-5 rounded-full border border-outline transition-all ${
                  step <= 7 ? "bg-primary" : "bg-surface-alt"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Mobile / Tablet Panel Switcher (single DOM tree, no duplicate editors) */}
        <div
          role="tablist"
          aria-label="Lesson panels"
          className="lg:hidden flex gap-2 p-1.5 rounded-[var(--radius-lg)] bg-surface-alt border-[2.5px] border-outline shadow-[var(--shadow-chunky-sm)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "task"}
            onClick={() => setMobileTab("task")}
            className={`flex-1 min-h-[44px] px-4 py-2 rounded-[var(--radius-md)] font-display font-extrabold text-base cursor-pointer ${
              mobileTab === "task"
                ? "bg-primary text-primary-fg border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
                : "text-ink hover:bg-surface border-2 border-transparent"
            }`}
          >
            Task &amp; Hints
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "code"}
            onClick={() => setMobileTab("code")}
            className={`flex-1 min-h-[44px] px-4 py-2 rounded-[var(--radius-md)] font-display font-extrabold text-base cursor-pointer ${
              mobileTab === "code"
                ? "bg-primary text-primary-fg border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
                : "text-ink hover:bg-surface border-2 border-transparent"
            }`}
          >
            Code &amp; Output
          </button>
        </div>

        {/* Single responsive grid: tabbed on mobile/tablet, split pane on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div
            className={`lg:col-span-5 ${mobileTab === "task" ? "block" : "hidden lg:block"}`}
          >
            {taskPanel}
          </div>
          <div
            className={`lg:col-span-7 ${mobileTab === "code" ? "block" : "hidden lg:block"}`}
          >
            {editorPanel}
          </div>
        </div>
      </main>
    </div>
  );
}
