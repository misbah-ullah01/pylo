"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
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
import { RobotMazeGame } from "@/components/lesson/RobotMazeGame";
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

// Gentle beginner exercise: NO type casting, NO input() — just your first print()!
const BEGINNER_EXERCISE = {
  id: "w04-m01-e01",
  title: "Step by Step & Your First print()",
  goal: 'Make Python greet Pip! Change the text inside print("...") so it prints exactly: Salam, Pip!',
  starter: 'print("Hello")\n',
  tests: [
    { stdin: "", stdout: "Salam, Pip!\n", hidden: false },
  ] satisfies ExerciseTestCase[],
  hints: [
    'Look at the words inside the quotes: "Hello".',
    'Replace Hello with Salam, Pip! — keep both quote marks "..." around it.',
    'Your line should look like: print("Salam, Pip!")',
  ],
};

const RECALL_QUESTIONS = [
  {
    q: "What is a computer program?",
    choices: [
      "A list of clear steps in the right order",
      "A random guess by the computer",
      "A video game controller",
    ],
    answer: 0,
  },
  {
    q: "What is a 'bug' in coding?",
    choices: [
      "An insect inside the laptop",
      "A mistake in your instructions that you can fix",
      "A gold star reward",
    ],
    answer: 1,
  },
  {
    q: "In Python, which command shows text on the screen?",
    choices: ['say("Hi")', 'show("Hi")', 'print("Hi")'],
    answer: 2,
  },
];

const STEPS = [
  { id: 0, label: "1. Story & Idea" },
  { id: 1, label: "2. Robot Game" },
  { id: 2, label: "3. Predict" },
  { id: 3, label: "4. Try print()" },
  { id: 4, label: "5. Quick Quiz" },
];

const DRAFT_SCOPE = `lesson:${BEGINNER_EXERCISE.id}`;

export default function SampleLessonPage() {
  const [step, setStep] = useState(0);
  const [mazeSolved, setMazeSolved] = useState(false);
  const [predictChoice, setPredictChoice] = useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [code, setCode] = useState(BEGINNER_EXERCISE.starter);
  const [hintIndex, setHintIndex] = useState(0);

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

  const quizCorrectCount = RECALL_QUESTIONS.filter(
    (item, idx) => quizAnswers[idx] === item.answer,
  ).length;

  const pipExpression: PipExpression =
    (step === 1 && mazeSolved) ||
    (step === 2 && predictChoice === 0) ||
    (step === 3 && runner.allPassed) ||
    (step === 4 && quizCorrectCount === RECALL_QUESTIONS.length)
      ? "cheering"
      : (step === 2 && predictChoice !== null && predictChoice !== 0) ||
          (step === 3 && runner.error)
        ? "encouraging"
        : step === 2
          ? "curious"
          : hintIndex > 0
            ? "thinking"
            : "happy";

  const starsEarned: 0 | 1 | 2 | 3 = runner.allPassed
    ? quizCorrectCount === RECALL_QUESTIONS.length && mazeSolved
      ? 3
      : 2
    : mazeSolved
      ? 1
      : 0;

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header & Interactive Step Progress */}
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
                Beginner Lesson • Interactive Game + First Python
              </p>
              <h1 className="text-xl sm:text-2xl font-display font-extrabold">
                {BEGINNER_EXERCISE.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ProgressStars earned={starsEarned} size="sm" />
            <div
              role="progressbar"
              aria-label="Lesson progress"
              aria-valuenow={step + 1}
              aria-valuemin={1}
              aria-valuemax={STEPS.length}
              className="hidden sm:flex items-center gap-1.5 p-2 rounded-full bg-surface border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
            >
              {STEPS.map((s) => (
                <span
                  key={s.id}
                  className={`h-3 w-5 rounded-full border border-outline transition-all ${
                    s.id <= step ? "bg-primary" : "bg-surface-alt"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Clickable Step Navigator */}
        <nav
          aria-label="Lesson stages"
          className="flex flex-wrap gap-2 p-1.5 rounded-[var(--radius-lg)] bg-surface-alt border-[2.5px] border-outline"
        >
          {STEPS.map((s) => {
            const active = s.id === step;
            return (
              <button
                key={s.id}
                type="button"
                aria-current={active ? "step" : undefined}
                onClick={() => setStep(s.id)}
                className={`flex-1 min-h-[44px] min-w-[110px] px-3 py-2 rounded-[var(--radius-md)] font-display font-extrabold text-xs sm:text-sm cursor-pointer transition-all ${
                  active
                    ? "bg-primary text-primary-fg border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
                    : "bg-transparent text-ink hover:bg-surface border-2 border-transparent"
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </nav>

        {/* STEP 0: STORY & INTERACTIVE THEORY */}
        {step === 0 && (
          <div className="space-y-5 animate-pop-in">
            <Card tone="gold" className="flex flex-col sm:flex-row items-center gap-5">
              <PipMascot expression="happy" size={108} animate />
              <div className="space-y-2 text-center sm:text-left">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-text">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Story Time with Pip
                </p>
                <h2 className="text-2xl font-display font-extrabold">
                  How Do Computers Understand Us?
                </h2>
                <p className="text-base font-semibold leading-relaxed">
                  Imagine telling a friendly robot how to walk across Robot
                  Village to fetch a basket of mangoes. A robot doesn&apos;t
                  guess — it follows your steps <strong>one by one, in exact order</strong>!
                </p>
              </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card tone="info" interactive className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-surface border-2 border-outline text-xs font-extrabold">
                  Idea 1: Sequence
                </span>
                <h3 className="text-lg font-display font-extrabold">
                  Order Matters!
                </h3>
                <p className="text-sm font-semibold">
                  Just like putting on socks <em>before</em> shoes, computers run
                  step 1 first, then step 2, then step 3.
                </p>
              </Card>

              <Card tone="alt" interactive className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-surface border-2 border-outline text-xs font-extrabold">
                  Idea 2: Debugging
                </span>
                <h3 className="text-lg font-display font-extrabold">
                  Bugs Are Normal!
                </h3>
                <p className="text-sm font-semibold">
                  If the robot bumps into a rock, that&apos;s just a{" "}
                  <strong>bug</strong>. Finding and fixing bugs makes you a real
                  programmer!
                </p>
              </Card>

              <Card interactive className="space-y-2">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-gold-bg text-gold-text border-2 border-outline text-xs font-extrabold">
                  Idea 3: print()
                </span>
                <h3 className="text-lg font-display font-extrabold">
                  Talking in Python
                </h3>
                <p className="text-sm font-semibold">
                  Later in this lesson, you&apos;ll use{" "}
                  <code>print(&quot;Salam!&quot;)</code> — quotes tell Python
                  &ldquo;this is text to show on screen.&rdquo;
                </p>
              </Card>
            </div>

            <div className="flex justify-end">
              <Button size="lg" onClick={() => setStep(1)}>
                Play the Robot Game
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 1: INTERACTIVE ROBOT MAZE GAME */}
        {step === 1 && (
          <div className="space-y-5 animate-pop-in">
            <RobotMazeGame onSolved={() => setMazeSolved(true)} />
            <div className="flex flex-wrap justify-between gap-3">
              <Button variant="secondary" onClick={() => setStep(0)}>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to Story
              </Button>
              <Button size="lg" onClick={() => setStep(2)}>
                Next: Predict Puzzle
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: PREDICT PUZZLE */}
        {step === 2 && (
          <div className="space-y-5 animate-pop-in">
            <Card className="space-y-5">
              <div className="flex items-start gap-4">
                <PipMascot expression={pipExpression} size={84} animate />
                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                    Predict Before You Code
                  </p>
                  <h2 className="text-2xl font-display font-extrabold">
                    Which Python line prints <code>Salam!</code> without an error?
                  </h2>
                  <p className="text-sm font-semibold text-ink-muted">
                    Remember: text in Python always wears quotes{" "}
                    <code>&quot; &quot;</code> around it!
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { code: 'print("Salam!")', note: "Quotes around the text" },
                  { code: "print(Salam!)", note: "Missing quote marks" },
                  { code: 'say("Salam!")', note: "Wrong command name" },
                ].map((opt, idx) => {
                  const picked = predictChoice === idx;
                  const correct = idx === 0;
                  return (
                    <button
                      key={opt.code}
                      type="button"
                      onClick={() => setPredictChoice(idx)}
                      className={`p-4 rounded-[var(--radius-md)] border-[2.5px] border-outline storybook-btn text-left cursor-pointer min-h-[76px] ${
                        picked
                          ? correct
                            ? "bg-success-bg"
                            : "bg-danger-bg"
                          : "bg-surface-alt hover:bg-surface"
                      }`}
                    >
                      <p className="font-mono font-extrabold text-base">
                        {opt.code}
                      </p>
                      {picked && (
                        <p className="text-xs font-extrabold mt-1.5">
                          {correct
                            ? "Spot on! Python loves quotes around text."
                            : `Not quite — ${opt.note}. Try another!`}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </Card>

            <div className="flex flex-wrap justify-between gap-3">
              <Button variant="secondary" onClick={() => setStep(1)}>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to Robot Game
              </Button>
              <Button size="lg" onClick={() => setStep(3)}>
                Try Your First Python Line
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: GENTLE BEGINNER PYTHON MAKE STEP */}
        {step === 3 && (
          <div className="space-y-5 animate-pop-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Pip Goal + Hints + Check */}
              <div className="lg:col-span-5 space-y-4">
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
                        ? "Woohoo! You just wrote real Python and greeted Pip! Ready for the quick quiz?"
                        : runner.error
                          ? runner.error.friendlyMessage
                          : hintIndex > 0
                            ? BEGINNER_EXERCISE.hints[hintIndex - 1]
                            : BEGINNER_EXERCISE.goal}
                    </p>
                  </div>
                </Card>

                <Card className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-display font-extrabold">
                      Goal Check
                    </h2>
                    <ProgressStars earned={runner.allPassed ? 3 : 0} size="sm" />
                  </div>

                  <ul className="space-y-2 text-sm" data-testid="exercise-test-list">
                    {BEGINNER_EXERCISE.tests.map((tc, idx) => {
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
                            <span className="font-mono text-xs font-bold">
                              Expected output: Salam, Pip!
                            </span>
                            {failed && res?.actual !== undefined && (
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
                        Math.min(prev + 1, BEGINNER_EXERCISE.hints.length),
                      )
                    }
                    disabled={hintIndex >= BEGINNER_EXERCISE.hints.length}
                  >
                    <Lightbulb className="w-4 h-4 text-gold" aria-hidden="true" />
                    {hintIndex === 0
                      ? "Need a Hint? (0/3)"
                      : hintIndex < BEGINNER_EXERCISE.hints.length
                        ? `Show Next Hint (${hintIndex}/3)`
                        : "All 3 Hints Shown"}
                  </Button>
                </Card>
              </div>

              {/* Right: CodeMirror 6 + Live Pyodide Console */}
              <div className="lg:col-span-7 space-y-4">
                <Card padded={false} className="overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-surface-alt border-b-2 border-outline">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="inline-flex items-center gap-1.5"
                      >
                        <span className="w-3 h-3 rounded-full bg-danger border border-outline" />
                        <span className="w-3 h-3 rounded-full bg-gold border border-outline" />
                        <span className="w-3 h-3 rounded-full bg-success border border-outline" />
                      </span>
                      <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded-full bg-surface border border-outline">
                        greet_pip.py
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
                    minHeight="180px"
                  />

                  <div className="p-3.5 bg-surface border-t-2 border-outline flex flex-wrap gap-2.5">
                    <Button
                      variant="success"
                      onClick={() => checkCode(code, BEGINNER_EXERCISE.tests)}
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
                      Run
                    </Button>
                    <Button variant="danger" onClick={stop} disabled={!isBusy}>
                      <Square className="w-4 h-4 fill-current" aria-hidden="true" />
                      Stop
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        clearDraft(DRAFT_SCOPE);
                        setCode(BEGINNER_EXERCISE.starter);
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
            </div>

            <div className="flex flex-wrap justify-between gap-3">
              <Button variant="secondary" onClick={() => setStep(2)}>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to Predict
              </Button>
              <Button size="lg" onClick={() => setStep(4)}>
                Finish: 3-Question Quiz
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 4: 3 RECALL QUESTIONS */}
        {step === 4 && (
          <div className="space-y-5 animate-pop-in">
            <Card tone="gold" className="flex items-center gap-4">
              <PipMascot expression={pipExpression} size={80} animate />
              <div>
                <h2 className="text-2xl font-display font-extrabold">
                  3 Quick Recall Questions
                </h2>
                <p className="text-sm font-semibold">
                  Score: {quizCorrectCount} / {RECALL_QUESTIONS.length} correct!
                </p>
              </div>
            </Card>

            <div className="space-y-4">
              {RECALL_QUESTIONS.map((item, qIdx) => {
                const picked = quizAnswers[qIdx];
                return (
                  <Card key={item.q} className="space-y-3">
                    <h3 className="text-lg font-display font-extrabold">
                      {qIdx + 1}. {item.q}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {item.choices.map((choice, cIdx) => {
                        const isPicked = picked === cIdx;
                        const isRight = cIdx === item.answer;
                        return (
                          <button
                            key={choice}
                            type="button"
                            onClick={() =>
                              setQuizAnswers((prev) => ({
                                ...prev,
                                [qIdx]: cIdx,
                              }))
                            }
                            className={`min-h-[48px] p-3 rounded-[var(--radius-md)] border-2 border-outline font-bold text-sm text-left cursor-pointer transition-colors ${
                              isPicked
                                ? isRight
                                  ? "bg-success-bg"
                                  : "bg-danger-bg"
                                : "bg-surface-alt hover:bg-surface"
                            }`}
                          >
                            {choice}
                          </button>
                        );
                      })}
                    </div>
                  </Card>
                );
              })}
            </div>

            <div className="flex flex-wrap justify-between gap-3">
              <Button variant="secondary" onClick={() => setStep(3)}>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to Python
              </Button>
              <Link
                href="/map"
                className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-[var(--radius-lg)] bg-primary text-primary-fg font-display font-extrabold border-[2.5px] border-outline storybook-btn"
              >
                Back to Adventure Map
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
