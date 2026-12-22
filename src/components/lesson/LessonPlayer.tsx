"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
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
import { TurtleCanvas } from "@/components/playground/TurtleCanvas";
import { isLessonUnlocked, type LessonData } from "@/data/curriculum";
import {
  clearDraft,
  loadDraft,
  pruneExpiredDrafts,
  saveDraft,
} from "@/lib/playground/draftStorage";
import { usePyodideRunner } from "@/lib/playground/usePyodideRunner";
import {
  createEmptyLearningState,
  loadLocalLearningState,
  saveLocalLessonCompletion,
  type ChildLearningState,
} from "@/lib/progress/localProgress";

interface LessonPlayerProps {
  lesson: LessonData;
}

type StageKind = "story" | "maze" | "predict" | "python" | "quiz";

interface StageDef {
  kind: StageKind;
  label: string;
}

export function LessonPlayer({ lesson }: LessonPlayerProps) {
  const stages = useMemo<StageDef[]>(() => {
    const list: StageDef[] = [{ kind: "story", label: "Story & Theory" }];
    if (lesson.maze) list.push({ kind: "maze", label: "Robot Game" });
    list.push({ kind: "predict", label: "Predict" });
    if (lesson.pythonTask) list.push({ kind: "python", label: "Try Python" });
    list.push({ kind: "quiz", label: "Quick Quiz" });
    return list.map((s, idx) => ({ ...s, label: `${idx + 1}. ${s.label}` }));
  }, [lesson]);

  const [learning, setLearning] = useState<ChildLearningState>(
    createEmptyLearningState,
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [progressLoaded, setProgressLoaded] = useState(false);

  const [stageIdx, setStageIdx] = useState(0);
  const [mazeSolved, setMazeSolved] = useState(false);
  const [predictChoice, setPredictChoice] = useState<number | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [code, setCode] = useState(lesson.pythonTask?.starter ?? "");
  const [hintIndex, setHintIndex] = useState(0);

  const needsPython = Boolean(lesson.pythonTask);
  const { state: runner, runCode, checkCode, stop, submitInput, clearOutput } =
    usePyodideRunner();

  const draftScope = `lesson:${lesson.id}`;

  useEffect(() => {
    let active = true;
    setStageIdx(0);
    setMazeSolved(false);
    setPredictChoice(null);
    setQuizAnswers({});
    setHintIndex(0);

    if (lesson.pythonTask) {
      pruneExpiredDrafts();
      const saved = loadDraft(draftScope);
      setCode(saved !== null ? saved : lesson.pythonTask.starter);
    } else {
      setCode("");
    }

    fetch("/api/progress")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active) return;
        setIsAdmin(Boolean(data?.isAdmin));
        if (data?.authenticated && data.state) {
          setLearning({
            ...data.state,
            isAuthenticated: true,
          });
        } else {
          setLearning(loadLocalLearningState());
        }
        setProgressLoaded(true);
      })
      .catch(() => {
        if (active) {
          setLearning(loadLocalLearningState());
          setProgressLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, [lesson, draftScope]);

  const handleCodeChange = (next: string) => {
    setCode(next);
    saveDraft(draftScope, next);
  };

  const savedStars = (learning.completed[lesson.id] ?? 0) as 0 | 1 | 2 | 3;

  const quizCorrectCount = lesson.recall.filter(
    (item, idx) => quizAnswers[idx] === item.answer,
  ).length;
  const quizComplete =
    Object.keys(quizAnswers).length === lesson.recall.length &&
    quizCorrectCount === lesson.recall.length;

  const activityDone =
    (lesson.maze ? mazeSolved : true) &&
    (lesson.pythonTask ? runner.allPassed : true);

  const computedStars: 0 | 1 | 2 | 3 = (() => {
    let s = savedStars;
    if (activityDone && quizComplete) {
      s = Math.max(s, 3) as 0 | 1 | 2 | 3;
    } else if (activityDone) {
      s = Math.max(s, 2) as 0 | 1 | 2 | 3;
    } else if (quizComplete) {
      s = Math.max(s, 1) as 0 | 1 | 2 | 3;
    }
    return s;
  })();

  // Persist newly earned stars & unlock next lesson on server (or local visitor storage)
  useEffect(() => {
    if (!progressLoaded || computedStars <= savedStars || computedStars < 1) {
      return;
    }
    const starsToSave = computedStars as 1 | 2 | 3;

    if (learning.isAuthenticated) {
      fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId: lesson.id, stars: starsToSave }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.state) {
            setLearning({
              ...data.state,
              isAuthenticated: true,
            });
          }
        })
        .catch(() => {});
    } else {
      const updated = saveLocalLessonCompletion(lesson.id, starsToSave);
      setLearning(updated);
    }
  }, [
    computedStars,
    savedStars,
    lesson.id,
    learning.isAuthenticated,
    progressLoaded,
  ]);

  const unlocked =
    !progressLoaded || isAdmin || isLessonUnlocked(lesson.id, learning.completed);

  const currentStage = stages[stageIdx] ?? stages[0];
  const isBusy =
    runner.status === "running" || runner.status === "waiting-input";

  const pipExpression: PipExpression =
    (currentStage.kind === "maze" && mazeSolved) ||
    (currentStage.kind === "predict" &&
      predictChoice === lesson.predict.correctIndex) ||
    (currentStage.kind === "python" && runner.allPassed) ||
    (currentStage.kind === "quiz" && quizComplete)
      ? "cheering"
      : (currentStage.kind === "predict" &&
            predictChoice !== null &&
            predictChoice !== lesson.predict.correctIndex) ||
          (currentStage.kind === "python" && runner.error)
        ? "encouraging"
        : currentStage.kind === "predict"
          ? "curious"
          : hintIndex > 0
            ? "thinking"
            : "happy";

  const goPrev = () => setStageIdx((i) => Math.max(0, i - 1));
  const goNext = () => setStageIdx((i) => Math.min(stages.length - 1, i + 1));

  if (!unlocked) {
    return (
      <div className="min-h-screen text-ink">
        <AppHeader />
        <main className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
          <Card tone="gold" className="text-center space-y-4">
            <div className="flex justify-center">
              <PipMascot expression="encouraging" size={104} animate />
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-text">
              <Lock className="w-4 h-4" aria-hidden="true" />
              Lesson Locked
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
              Finish the Previous Stop First!
            </h1>
            <p className="text-sm sm:text-base font-semibold">
              Pylo builds your skills step by step so nothing feels too hard.
              Complete the earlier lesson on the Adventure Map to unlock{" "}
              <strong>{lesson.title}</strong>!
            </p>
            <div className="pt-2">
              <Link
                href="/map"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-[var(--radius-md)] bg-primary text-primary-fg font-display font-extrabold border-[2.5px] border-outline storybook-btn"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back to Adventure Map
              </Link>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Top bar */}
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
                {lesson.worldTitle} • {lesson.orderLabel} • ~
                {lesson.estimatedMinutes} min
              </p>
              <h1 className="text-xl sm:text-2xl font-display font-extrabold">
                {lesson.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ProgressStars earned={computedStars} size="sm" />
            <div
              role="progressbar"
              aria-label="Lesson progress"
              aria-valuenow={stageIdx + 1}
              aria-valuemin={1}
              aria-valuemax={stages.length}
              className="hidden sm:flex items-center gap-1.5 p-2 rounded-full bg-surface border-2 border-outline shadow-[var(--shadow-chunky-sm)]"
            >
              {stages.map((s, idx) => (
                <span
                  key={s.label}
                  className={`h-3 w-5 rounded-full border border-outline transition-all ${
                    idx <= stageIdx ? "bg-primary" : "bg-surface-alt"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Clickable Stage Bar */}
        <nav
          aria-label="Lesson stages"
          className="flex flex-wrap gap-2 p-1.5 rounded-[var(--radius-lg)] bg-surface-alt border-[2.5px] border-outline"
        >
          {stages.map((s, idx) => {
            const active = idx === stageIdx;
            return (
              <button
                key={s.label}
                type="button"
                aria-current={active ? "step" : undefined}
                onClick={() => setStageIdx(idx)}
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

        {/* STAGE: STORY & THEORY */}
        {currentStage.kind === "story" && (
          <div className="space-y-5 animate-pop-in">
            <Card
              tone="gold"
              className="flex flex-col sm:flex-row items-center gap-5"
            >
              <PipMascot expression="happy" size={108} animate />
              <div className="space-y-2.5 text-center sm:text-left">
                <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-gold-text">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Story Time with Pip
                </p>
                <h2 className="text-2xl font-display font-extrabold">
                  {lesson.story.heading}
                </h2>
                {lesson.story.paragraphs.map((p, i) => (
                  <p
                    key={i}
                    className="text-sm sm:text-base font-semibold leading-relaxed"
                  >
                    {p}
                  </p>
                ))}
              </div>
            </Card>

            {/* Real-life Analogy + Mini Theory Guide */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card tone="info" className="flex items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-surface border-2 border-outline shrink-0"
                >
                  <BookOpen className="w-5 h-5 text-primary" />
                </span>
                <div>
                  <h3 className="text-lg font-display font-extrabold">
                    {lesson.story.analogyTitle}
                  </h3>
                  <p className="text-sm font-semibold mt-1 leading-relaxed">
                    {lesson.story.analogyText}
                  </p>
                </div>
              </Card>

              <Card tone="alt" className="flex items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-surface border-2 border-outline shrink-0"
                >
                  <GraduationCap className="w-5 h-5 text-warm" />
                </span>
                <div>
                  <h3 className="text-lg font-display font-extrabold">
                    How Computers Think (Mini Theory)
                  </h3>
                  <p className="text-sm font-semibold mt-1 leading-relaxed">
                    Computers follow exact rules: they read one instruction at a
                    time, never skip ahead, and tell you with an error whenever
                    an instruction is unclear. Understanding{" "}
                    <strong>why</strong> each step works makes every future
                    lesson easier!
                  </p>
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {lesson.concepts.map((card, i) => (
                <Card
                  key={card.title}
                  tone={i === 1 ? "alt" : "default"}
                  interactive
                  className="space-y-2"
                >
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-gold-bg text-gold-text border-2 border-outline text-xs font-extrabold">
                    {card.badge}
                  </span>
                  <h3 className="text-lg font-display font-extrabold">
                    {card.title}
                  </h3>
                  <p className="text-sm font-semibold leading-relaxed">
                    {card.body}
                  </p>
                </Card>
              ))}
            </div>

            <div className="flex justify-end">
              <Button size="lg" onClick={goNext}>
                Next: {stages[1]?.label}
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STAGE: INTERACTIVE ROBOT MAZE */}
        {currentStage.kind === "maze" && lesson.maze && (
          <div className="space-y-5 animate-pop-in">
            <RobotMazeGame
              config={lesson.maze}
              onSolved={() => setMazeSolved(true)}
            />
            <div className="flex flex-wrap justify-between gap-3">
              <Button variant="secondary" onClick={goPrev}>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back
              </Button>
              <Button size="lg" onClick={goNext}>
                Next: {stages[stageIdx + 1]?.label}
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STAGE: PREDICT PUZZLE */}
        {currentStage.kind === "predict" && (
          <div className="space-y-5 animate-pop-in">
            <Card className="space-y-5">
              <div className="flex items-start gap-4">
                <PipMascot expression={pipExpression} size={84} animate />
                <div className="space-y-1">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                    Predict &amp; Think
                  </p>
                  <h2 className="text-xl sm:text-2xl font-display font-extrabold">
                    {lesson.predict.prompt}
                  </h2>
                  <p className="text-sm font-semibold text-ink-muted">
                    {lesson.predict.subtext}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {lesson.predict.options.map((opt, idx) => {
                  const picked = predictChoice === idx;
                  const correct = idx === lesson.predict.correctIndex;
                  return (
                    <button
                      key={opt.label}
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
                      <p
                        className={`${
                          opt.isCode
                            ? "font-mono text-base"
                            : "text-sm sm:text-base"
                        } font-extrabold`}
                      >
                        {opt.label}
                      </p>
                      {picked && (
                        <p className="text-xs font-extrabold mt-2">
                          {opt.explanation}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </Card>

            <div className="flex flex-wrap justify-between gap-3">
              <Button variant="secondary" onClick={goPrev}>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back
              </Button>
              <Button size="lg" onClick={goNext}>
                Next: {stages[stageIdx + 1]?.label}
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STAGE: GUIDED PYTHON EXERCISE */}
        {currentStage.kind === "python" && lesson.pythonTask && needsPython && (
          <div className="space-y-5 animate-pop-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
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
                    <p className="text-sm sm:text-base font-bold text-ink leading-snug whitespace-pre-line">
                      {runner.allPassed
                        ? lesson.pythonTask.successMessage
                        : runner.error
                          ? runner.error.friendlyMessage
                          : hintIndex > 0
                            ? lesson.pythonTask.hints[hintIndex - 1]
                            : lesson.pythonTask.goal}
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

                  <ul
                    className="space-y-2 text-sm"
                    data-testid="exercise-test-list"
                  >
                    {lesson.pythonTask.tests.map((tc, idx) => {
                      const res = runner.testResults?.[idx];
                      const passed = res?.passed === true;
                      const failed = res?.passed === false;

                      return (
                        <li
                          key={idx}
                          className={`flex items-center justify-between gap-2 p-3 rounded-[var(--radius-sm)] border-2 transition-colors ${
                            passed
                              ? "bg-success-bg border-success"
                              : failed
                                ? "bg-danger-bg border-danger"
                                : "bg-surface-alt border-outline-subtle"
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="font-mono text-xs font-bold whitespace-pre-line">
                              Expected: {tc.stdout.trim()}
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
                        Math.min(prev + 1, lesson.pythonTask!.hints.length),
                      )
                    }
                    disabled={hintIndex >= lesson.pythonTask.hints.length}
                  >
                    <Lightbulb className="w-4 h-4 text-gold" aria-hidden="true" />
                    {hintIndex === 0
                      ? "Need a Hint? (0/3)"
                      : hintIndex < lesson.pythonTask.hints.length
                        ? `Show Next Hint (${hintIndex}/3)`
                        : "All 3 Hints Shown"}
                  </Button>
                </Card>

                {runner.turtleCommands.length > 0 && (
                  <Card className="space-y-2">
                    <h2 className="text-base font-display font-extrabold">
                      Turtle Drawing
                    </h2>
                    <TurtleCanvas commands={runner.turtleCommands} />
                  </Card>
                )}
              </div>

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
                        {lesson.pythonTask.filename}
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
                    minHeight="190px"
                  />

                  <div className="p-3.5 bg-surface border-t-2 border-outline flex flex-wrap gap-2.5">
                    <Button
                      variant="success"
                      onClick={() =>
                        checkCode(code, lesson.pythonTask!.tests)
                      }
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
                        clearDraft(draftScope);
                        setCode(lesson.pythonTask!.starter);
                        clearOutput();
                      }}
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      Reset
                    </Button>
                  </div>
                </Card>

                <InteractiveConsole
                  runner={runner}
                  onSubmitInput={submitInput}
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-3">
              <Button variant="secondary" onClick={goPrev}>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back
              </Button>
              <Button size="lg" onClick={goNext}>
                Next: {stages[stageIdx + 1]?.label}
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* STAGE: 3 RECALL QUESTIONS */}
        {currentStage.kind === "quiz" && (
          <div className="space-y-5 animate-pop-in">
            <Card tone="gold" className="flex items-center gap-4">
              <PipMascot expression={pipExpression} size={80} animate />
              <div>
                <h2 className="text-2xl font-display font-extrabold">
                  3 Quick Recall Questions
                </h2>
                <p className="text-sm font-semibold">
                  Score: {quizCorrectCount} / {lesson.recall.length} correct!
                  {computedStars > 0 &&
                    ` • Saved ${computedStars} star${computedStars === 1 ? "" : "s"}!`}
                </p>
              </div>
            </Card>

            <div className="space-y-4">
              {lesson.recall.map((item, qIdx) => {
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
              <Button variant="secondary" onClick={goPrev}>
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Back
              </Button>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/map"
                  className="inline-flex items-center justify-center gap-2 min-h-[52px] px-5 rounded-[var(--radius-lg)] bg-surface text-ink font-display font-extrabold border-[2.5px] border-outline storybook-btn"
                >
                  Adventure Map
                </Link>
                {lesson.nextLessonId && computedStars > 0 && (
                  <Link
                    href={`/lesson/${lesson.nextLessonId}`}
                    className="inline-flex items-center justify-center gap-2 min-h-[52px] px-6 rounded-[var(--radius-lg)] bg-primary text-primary-fg font-display font-extrabold border-[2.5px] border-outline storybook-btn"
                  >
                    Next Lesson
                    <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
