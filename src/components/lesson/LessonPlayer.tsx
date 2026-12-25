"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Eye,
  Lightbulb,
  Lock,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  Wrench,
  XCircle,
} from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PipMascot } from "@/components/ui/PipMascot";
import { ProgressStars } from "@/components/ui/ProgressStars";
import {
  InlinePythonBox,
  type SharedRunnerHandle,
} from "@/components/lesson/InlinePythonBox";
import { RobotMazeGame } from "@/components/lesson/RobotMazeGame";
import {
  CastleGuardGame,
  CatchTheBotGame,
  CodeJigsawGame,
  PromptPilotGame,
  StepThroughTheatre,
  TrainPipsEyesGame,
} from "@/components/lesson/PrimmGames";
import {
  type LessonData,
  isLessonUnlocked,
} from "@/data/curriculum";
import { usePyodideRunner } from "@/lib/playground/usePyodideRunner";
import {
  createEmptyLearningState,
  loadLocalLearningState,
  saveLocalLessonCompletion,
  type ChildLearningState,
} from "@/lib/progress/localProgress";

export function LessonPlayer({ lesson }: { lesson: LessonData }) {
  const {
    state: pyState,
    runCode,
    checkCode,
    stop,
    submitInput,
  } = usePyodideRunner();

  const [activeBoxId, setActiveBoxId] = useState<string | null>(null);

  const sharedRunner: SharedRunnerHandle = useMemo(
    () => ({
      state: pyState,
      activeBoxId,
      runForBox: (boxId, code) => {
        setActiveBoxId(boxId);
        runCode(code);
      },
      checkForBox: (boxId, code, tests, methodCheck) => {
        setActiveBoxId(boxId);
        checkCode(code, tests, methodCheck);
      },
      stop,
      submitInput,
    }),
    [pyState, activeBoxId, runCode, checkCode, stop, submitInput],
  );

  // Progress & access state (prevents B20 flash!)
  const [learning, setLearning] = useState<ChildLearningState>(
    createEmptyLearningState,
  );
  const [progressLoaded, setProgressLoaded] = useState(false);
  const [canPreviewAll, setCanPreviewAll] = useState(false);

  // PRIMM Stage completion state
  const [predictedIdx, setPredictedIdx] = useState<number | null>(null);
  const [ranExample, setRanExample] = useState(false);
  const [investigateAnswers, setInvestigateAnswers] = useState<
    Record<number, number>
  >({});
  const [reviewAnswers, setReviewAnswers] = useState<Record<number, number>>({});
  const [mod1Passed, setMod1Passed] = useState(false);
  const [mod2Passed, setMod2Passed] = useState(false);
  const [makePassed, setMakePassed] = useState(false);
  const [explanationText, setExplanationText] = useState("");
  const [botChecked, setBotChecked] = useState(false);
  const [hintLevel, setHintLevel] = useState(0); // 0..3 progressive hints
  const [speaking, setSpeaking] = useState(false);

  // Reset stage state when switching lessons
  useEffect(() => {
    let active = true;
    setPredictedIdx(null);
    setRanExample(false);
    setInvestigateAnswers({});
    setReviewAnswers({});
    setMod1Passed(false);
    setMod2Passed(false);
    setMakePassed(false);
    setExplanationText("");
    setBotChecked(false);
    setHintLevel(0);
    setActiveBoxId(null);
    setProgressLoaded(false);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }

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
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [lesson.id]);

  // Read-aloud toggle (Web Speech API)
  const toggleReadAloud = useCallback(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      `${lesson.title}. ${lesson.hook} Prediction question: ${lesson.predict.prompt}`,
    );
    utter.lang = "en-US";
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  }, [lesson.title, lesson.hook, lesson.predict.prompt, speaking]);

  const savedStars = (learning.completed[lesson.id] ?? 0) as 0 | 1 | 2 | 3;

  // PRIMM gate rules (B11 & B12): Predict MUST happen before Run unlocks!
  const hasPredicted = predictedIdx !== null;
  const investigateAllCorrect =
    lesson.investigateQuestions.every(
      (q, i) => investigateAnswers[i] === q.correctIndex,
    ) &&
    lesson.reviewQuestions.every(
      (q, i) => reviewAnswers[i] === q.correctIndex,
    );

  // Section 3.3 Star Rules:
  // ★   = Predict + Run + Investigate completed
  // ★★  = Both Modify tasks completed
  // ★★★ = Make completed AND child explains one line (>= 10 chars)
  const star1Done = hasPredicted && ranExample && investigateAllCorrect;
  const star2Done = star1Done && mod1Passed && mod2Passed;
  const star3Done =
    star2Done && makePassed && explanationText.trim().length >= 10;

  const earnedStars = Math.max(
    savedStars,
    star3Done ? 3 : star2Done ? 2 : star1Done ? 1 : 0,
  ) as 0 | 1 | 2 | 3;

  // Persist stars to server or local storage
  useEffect(() => {
    if (!progressLoaded || earnedStars <= savedStars || earnedStars < 1) return;
    const starsToSave = earnedStars as 1 | 2 | 3;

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
    earnedStars,
    savedStars,
    lesson.id,
    learning.isAuthenticated,
    progressLoaded,
  ]);

  const unlocked =
    canPreviewAll ||
    isLessonUnlocked(
      lesson.id,
      learning.completed,
      learning.placementWorld ?? 1,
    );

  // Smooth-scroll outline rail items
  const outlineStages = [
    { id: "stage-hook", label: "0. Hook", done: true, locked: false },
    { id: "stage-predict", label: "1. Predict", done: hasPredicted, locked: false },
    { id: "stage-run", label: "2. Run", done: ranExample, locked: !hasPredicted && !canPreviewAll },
    { id: "stage-investigate", label: "3. Investigate", done: investigateAllCorrect, locked: !ranExample && !canPreviewAll },
    { id: "stage-modify", label: "4. Modify", done: mod1Passed && mod2Passed, locked: !star1Done && !canPreviewAll },
    { id: "stage-make", label: "5. Make", done: makePassed && explanationText.trim().length >= 10, locked: !star2Done && !canPreviewAll },
    { id: "stage-bot", label: "6. Bot Check", done: botChecked, locked: !hasPredicted && !canPreviewAll },
  ];

  // Prevent locked-flash (B20)
  if (!progressLoaded) {
    return (
      <div className="min-h-screen text-ink">
        <AppHeader />
        <main className="max-w-4xl mx-auto px-4 py-12">
          <Card className="animate-pulse space-y-4">
            <div className="h-6 w-48 rounded bg-surface-alt" />
            <div className="h-10 w-80 rounded bg-surface-alt" />
            <div className="h-32 w-full rounded bg-surface-alt" />
          </Card>
        </main>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen text-ink">
        <AppHeader />
        <main className="max-w-xl mx-auto px-4 py-14">
          <Card className="text-center space-y-4">
            <Lock className="w-12 h-12 text-ink-muted mx-auto" />
            <h1 className="text-2xl font-display font-extrabold">
              Lesson Locked
            </h1>
            <p className="text-sm font-semibold text-ink-muted">
              Finish the previous lesson (earn at least 1 star by completing Predict, Run, and Investigate) to unlock{" "}
              <strong className="text-ink">{lesson.title}</strong>!
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <Link href="/map">
                <Button variant="primary">Back to World Map</Button>
              </Link>
              <Link href="/placement">
                <Button variant="secondary">Find My Starting Point</Button>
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

      {/* Top Slim Lesson Header Bar */}
      <div className="border-b border-outline-subtle bg-surface/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/map"
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-surface-alt border border-outline-subtle hover:border-outline text-xs font-extrabold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Map
            </Link>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary truncate">
                {lesson.worldTitle} • {lesson.orderLabel} • {lesson.gameEngineTag}
              </p>
              <h1 className="text-lg sm:text-xl font-display font-extrabold truncate">
                {lesson.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {canPreviewAll && (
              <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-info-bg border border-primary/40 text-[11px] font-extrabold text-info-text">
                <Eye className="w-3.5 h-3.5" />
                Full Course Preview
              </span>
            )}
            <button
              type="button"
              onClick={toggleReadAloud}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-surface-alt border border-outline-subtle hover:border-primary text-xs font-extrabold cursor-pointer"
              aria-label={speaking ? "Stop reading aloud" : "Read lesson aloud"}
            >
              {speaking ? (
                <>
                  <VolumeX className="w-4 h-4 text-danger" />
                  Stop Audio
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-primary" />
                  Read Aloud
                </>
              )}
            </button>
            <ProgressStars earned={earnedStars} size="sm" />
          </div>
        </div>
      </div>

      {/* Page-Style Lecture Grid: Sticky Left PRIMM Rail + Flowing Notebook Page */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sticky Left PRIMM Outline Rail */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-20 space-y-4">
          <Card className="!p-4 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              PRIMM Lesson Flow
            </p>
            <nav aria-label="PRIMM stages" className="space-y-1.5">
              {outlineStages.map((s) => (
                <a
                  key={s.id}
                  href={s.locked ? undefined : `#${s.id}`}
                  aria-disabled={s.locked}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-extrabold border transition-colors ${
                    s.locked
                      ? "bg-surface-alt/50 border-transparent text-ink-muted opacity-60 cursor-not-allowed"
                      : s.done
                        ? "bg-success-bg/50 border-success/40 text-ink hover:border-success"
                        : "bg-surface-alt border-outline-subtle text-ink hover:border-primary"
                  }`}
                >
                  <span>{s.label}</span>
                  {s.locked ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : s.done ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-success" />
                  ) : null}
                </a>
              ))}
            </nav>

            <div className="pt-3 border-t border-outline-subtle space-y-1.5 text-[11px] font-bold text-ink-muted">
              <p className="font-extrabold text-ink">How Stars Work:</p>
              <p>★ Predict + Run + Investigate</p>
              <p>★★ Complete both Modify tasks</p>
              <p>★★★ Complete Make + explain 1 line</p>
            </div>
          </Card>

          {/* 3-Level Progressive Hints Widget */}
          <Card className="!p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4" />
                3-Level Hints
              </p>
              <span className="text-[11px] font-extrabold text-ink-muted">
                {hintLevel}/3
              </span>
            </div>
            {hintLevel > 0 && (
              <div className="space-y-2">
                {lesson.hints.slice(0, hintLevel).map((h, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-xl bg-info-bg border border-primary/30 text-xs font-bold text-ink whitespace-pre-line"
                  >
                    <span className="text-[10px] uppercase tracking-wider text-primary block mb-0.5">
                      Level {i + 1}:{" "}
                      {i === 0 ? "Question" : i === 1 ? "Where to look" : "Partial example"}
                    </span>
                    {h}
                  </div>
                ))}
              </div>
            )}
            <Button
              variant="secondary"
              size="md"
              disabled={hintLevel >= 3}
              onClick={() => setHintLevel((v) => Math.min(3, v + 1))}
              className="w-full !min-h-[38px] !text-xs"
            >
              {hintLevel === 0
                ? "Need a Hint?"
                : hintLevel < 3
                  ? `Show Level ${hintLevel + 1} Hint`
                  : "All 3 Hints Shown"}
            </Button>
          </Card>
        </aside>

        {/* Main Flowing Textbook + Interactive Python Page */}
        <main className="lg:col-span-9 space-y-8 pb-14">
          {/* STAGE 0: HOOK */}
          <section id="stage-hook" className="scroll-mt-24">
            <Card tone="gold" className="flex flex-col sm:flex-row items-center gap-5">
              <PipMascot
                expression={earnedStars >= 1 ? "cheering" : "happy"}
                size={88}
                animate
              />
              <div className="space-y-1.5 text-center sm:text-left">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-gold-text">
                  <Sparkles className="w-3.5 h-3.5" />
                  Stage 0 • Hook ({lesson.estimatedMinutes} min)
                </span>
                <p className="text-base sm:text-lg font-bold text-ink leading-relaxed">
                  {lesson.hook}
                </p>
              </div>
            </Card>
          </section>

          {/* STAGE 1: PREDICT (ALWAYS FIRST!) */}
          <section id="stage-predict" className="scroll-mt-24 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
                  Stage 1 • Predict First (Wrong guesses never cost stars!)
                </p>
                <h2 className="text-xl sm:text-2xl font-display font-extrabold">
                  Read the Code &amp; Predict What Happens
                </h2>
              </div>
              {hasPredicted && (
                <span className="px-3 py-1 rounded-full bg-success-bg border border-success text-xs font-extrabold">
                  Prediction Saved
                </span>
              )}
            </div>

            <Card className="space-y-4">
              <pre className="p-4 rounded-xl bg-[#0B1220] text-slate-100 font-mono text-xs sm:text-sm overflow-x-auto border border-slate-700">
                {lesson.exampleCode}
              </pre>

              <p className="text-base font-extrabold text-ink">
                {lesson.predict.prompt}
              </p>

              <div className="space-y-2.5">
                {lesson.predict.options.map((opt, idx) => {
                  const chosen = predictedIdx === idx;
                  const isCorrect = idx === lesson.predict.correctIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setPredictedIdx(idx)}
                      className={`w-full text-left p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                        chosen
                          ? isCorrect
                            ? "bg-success-bg border-success"
                            : "bg-gold-bg border-warm"
                          : "bg-surface-alt border-outline-subtle hover:border-primary"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-extrabold ${opt.isCode ? "font-mono" : ""}`}
                        >
                          {opt.label}
                        </span>
                        {chosen &&
                          (isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
                          ) : (
                            <Sparkles className="w-5 h-5 text-warm shrink-0" />
                          ))}
                      </div>
                      {chosen && (
                        <p className="text-xs font-bold text-ink mt-1.5">
                          {opt.explanation}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </Card>
          </section>

          {/* STAGE 2: RUN (Beside Prediction + Interactive Python Sandbox + Optional Game) */}
          <section id="stage-run" className="scroll-mt-24 space-y-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
                Stage 2 • Run &amp; Compare
              </p>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold">
                Run the Program and Compare With Your Prediction
              </h2>
            </div>

            {!hasPredicted && !canPreviewAll ? (
              <Card className="bg-surface-alt border-dashed text-center py-8 space-y-2">
                <Lock className="w-7 h-7 text-ink-muted mx-auto" />
                <p className="text-sm font-extrabold text-ink-muted">
                  Make your prediction in Stage 1 above to unlock Run!
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {predictedIdx !== null && (
                  <div className="p-3.5 rounded-xl bg-info-bg border border-primary/40 text-xs sm:text-sm font-bold flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>You predicted:</strong>{" "}
                      {lesson.predict.options[predictedIdx]?.label}
                    </span>
                    <span className="text-primary font-extrabold">
                      Press Run Python below to compare!
                    </span>
                  </div>
                )}

                <InlinePythonBox
                  boxId={`${lesson.id}-run`}
                  label="Stage 2 Example — Run & Experiment in Python"
                  starterCode={lesson.exampleCode}
                  runner={sharedRunner}
                  showTurtle={lesson.exampleShowTurtle}
                  onRunComplete={() => setRanExample(true)}
                />

                {/* Optional interactive game widget for this world */}
                {lesson.maze && (
                  <RobotMazeGame
                    config={lesson.maze}
                    onSolved={() => setRanExample(true)}
                  />
                )}
                {lesson.castleGuard && (
                  <CastleGuardGame
                    config={lesson.castleGuard}
                    onSolved={() => setRanExample(true)}
                  />
                )}
                {lesson.jigsaw && (
                  <CodeJigsawGame
                    config={lesson.jigsaw}
                    onSolved={() => setRanExample(true)}
                  />
                )}
                {lesson.promptPilot && (
                  <PromptPilotGame
                    config={lesson.promptPilot}
                    onSolved={() => setRanExample(true)}
                  />
                )}
                {lesson.trainClassifier && (
                  <TrainPipsEyesGame
                    config={lesson.trainClassifier}
                    onSolved={() => setRanExample(true)}
                  />
                )}
              </div>
            )}
          </section>

          {/* STAGE 3: INVESTIGATE (Step-Through + Why + 2 Review Qs) */}
          <section id="stage-investigate" className="scroll-mt-24 space-y-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
                Stage 3 • Investigate (Unlocks ★ Star 1)
              </p>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold">
                Step Through Line by Line &amp; Answer Why
              </h2>
            </div>

            {!ranExample && !canPreviewAll ? (
              <Card className="bg-surface-alt border-dashed text-center py-8 space-y-2">
                <Play className="w-7 h-7 text-ink-muted mx-auto" />
                <p className="text-sm font-extrabold text-ink-muted">
                  Run the example in Stage 2 above to unlock Investigate!
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                <StepThroughTheatre
                  codeLines={lesson.stepThrough.codeLines}
                  frames={lesson.stepThrough.frames}
                />

                <Card className="space-y-5">
                  {lesson.investigateQuestions.map((q, qIdx) => (
                    <div key={`inv-${qIdx}`} className="space-y-2.5">
                      <p className="text-sm sm:text-base font-extrabold text-ink">
                        Investigate Question: {q.prompt}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => {
                          const selected = investigateAnswers[qIdx] === oIdx;
                          const ok = oIdx === q.correctIndex;
                          return (
                            <button
                              key={oIdx}
                              type="button"
                              onClick={() =>
                                setInvestigateAnswers((prev) => ({
                                  ...prev,
                                  [qIdx]: oIdx,
                                }))
                              }
                              className={`w-full text-left p-3 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${
                                selected
                                  ? ok
                                    ? "bg-success-bg border-success"
                                    : "bg-danger-soft border-danger"
                                  : "bg-surface-alt border-outline-subtle hover:border-primary"
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span>{opt.label}</span>
                                {selected &&
                                  (ok ? (
                                    <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                                  ) : (
                                    <XCircle className="w-4 h-4 text-danger shrink-0" />
                                  ))}
                              </div>
                              {selected && (
                                <p className="text-xs font-semibold mt-1 text-ink">
                                  {opt.explanation}
                                </p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  {/* Two Spaced Review Questions from Older Lessons */}
                  <div className="pt-4 border-t border-outline-subtle space-y-4">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                      Quick Spaced Review (2 Questions)
                    </p>
                    {lesson.reviewQuestions.map((rq, rIdx) => (
                      <div key={`rev-${rIdx}`} className="space-y-2">
                        <p className="text-sm font-extrabold text-ink">
                          {rIdx + 1}. {rq.prompt}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {rq.options.map((opt, oIdx) => {
                            const selected = reviewAnswers[rIdx] === oIdx;
                            const ok = oIdx === rq.correctIndex;
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() =>
                                  setReviewAnswers((prev) => ({
                                    ...prev,
                                    [rIdx]: oIdx,
                                  }))
                                }
                                className={`text-left p-3 rounded-xl border-2 text-xs font-bold cursor-pointer ${
                                  selected
                                    ? ok
                                      ? "bg-success-bg border-success"
                                      : "bg-danger-soft border-danger"
                                    : "bg-surface-alt border-outline-subtle hover:border-primary"
                                }`}
                              >
                                <span>{opt.label}</span>
                                {selected && (
                                  <p className="text-[11px] font-semibold mt-1">
                                    {opt.explanation}
                                  </p>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}
          </section>

          {/* STAGE 4: MODIFY (2 Tasks with Inline Python Boxes) */}
          <section id="stage-modify" className="scroll-mt-24 space-y-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-primary flex items-center gap-1.5">
                <Wrench className="w-3.5 h-3.5" />
                Stage 4 • Modify (Complete Both for ★★ Star 2)
              </p>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold">
                Tweak the Working Program (Easy → Harder)
              </h2>
            </div>

            {!star1Done && !canPreviewAll ? (
              <Card className="bg-surface-alt border-dashed text-center py-8 space-y-2">
                <Lock className="w-7 h-7 text-ink-muted mx-auto" />
                <p className="text-sm font-extrabold text-ink-muted">
                  Complete Stage 3 Investigate &amp; Review above to unlock Modify!
                </p>
              </Card>
            ) : (
              <div className="space-y-5">
                {lesson.modifyTasks.map((task, idx) => (
                  <div key={idx} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-display font-extrabold">
                        {task.title}
                      </h3>
                      {(idx === 0 ? mod1Passed : mod2Passed) && (
                        <span className="text-xs font-extrabold text-success inline-flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" /> Completed
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-ink-muted">
                      {task.instruction}
                    </p>
                    <InlinePythonBox
                      boxId={`${lesson.id}-mod-${idx}`}
                      label={task.title}
                      starterCode={task.starterCode}
                      runner={sharedRunner}
                      tests={task.tests}
                      methodCheck={task.methodCheck}
                      showTurtle={task.showTurtle}
                      onPass={() =>
                        idx === 0 ? setMod1Passed(true) : setMod2Passed(true)
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* STAGE 5: MAKE (+ Explain One Line for ★★★ Star 3) */}
          <section id="stage-make" className="scroll-mt-24 space-y-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
                Stage 5 • Make &amp; Explain (Earns ★★★ Star 3)
              </p>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold">
                Build It Yourself From the Goal
              </h2>
            </div>

            {!star2Done && !canPreviewAll ? (
              <Card className="bg-surface-alt border-dashed text-center py-8 space-y-2">
                <Lock className="w-7 h-7 text-ink-muted mx-auto" />
                <p className="text-sm font-extrabold text-ink-muted">
                  Complete both Modify tasks in Stage 4 to unlock Make!
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                <Card tone="info" className="!p-4">
                  <p className="text-sm sm:text-base font-extrabold text-ink">
                    Goal: {lesson.makeTask.goal}
                  </p>
                </Card>

                <InlinePythonBox
                  boxId={`${lesson.id}-make`}
                  label="Stage 5 Make — Write & Check Your Solution"
                  starterCode={lesson.makeTask.starterCode}
                  runner={sharedRunner}
                  tests={lesson.makeTask.tests}
                  methodCheck={lesson.makeTask.methodCheck}
                  showTurtle={lesson.makeTask.showTurtle}
                  onPass={() => setMakePassed(true)}
                  minHeight="170px"
                />

                <Card className="space-y-2.5">
                  <label
                    htmlFor="explain-line"
                    className="block text-sm font-extrabold text-ink"
                  >
                    Explain One Line (Required for ★★★):{" "}
                    <span className="font-semibold text-ink-muted">
                      {lesson.makeTask.explainPrompt}
                    </span>
                  </label>
                  <textarea
                    id="explain-line"
                    rows={2}
                    value={explanationText}
                    onChange={(e) => setExplanationText(e.target.value)}
                    placeholder="Write 1 clear sentence explaining how your code works..."
                    className="w-full p-3 rounded-xl bg-surface-alt border-2 border-outline-subtle text-sm font-semibold text-ink focus:outline-none focus:border-primary"
                  />
                  {makePassed && explanationText.trim().length >= 10 && (
                    <p className="text-xs font-extrabold text-success inline-flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Awesome! You earned all 3 stars on this lesson!
                    </p>
                  )}
                </Card>
              </div>
            )}
          </section>

          {/* STAGE 6: BOT CHECK (Guided Vibe Coding in EVERY Lesson!) */}
          <section id="stage-bot" className="scroll-mt-24 space-y-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-violet flex items-center gap-1.5">
                <Bot className="w-4 h-4" />
                Stage 6 • Bot Check (Vibe Coding Practice)
              </p>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold">
                Inspect the Robot Helper&apos;s Code
              </h2>
            </div>

            <CatchTheBotGame
              config={lesson.botCheck}
              onComplete={() => setBotChecked(true)}
            />
          </section>

          {/* Next Lesson Footer */}
          <Card className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
                Lesson Progress
              </p>
              <div className="flex items-center gap-3 mt-1">
                <ProgressStars earned={earnedStars} size="md" />
                <span className="text-sm font-extrabold">
                  {earnedStars >= 1
                    ? "Next lesson unlocked!"
                    : "Earn ★ 1 star (Stages 1–3) to unlock the next lesson"}
                </span>
              </div>
            </div>
            {lesson.nextLessonId && (earnedStars >= 1 || canPreviewAll) && (
              <Link href={`/lesson/${lesson.nextLessonId}`}>
                <Button variant="primary" size="lg">
                  Next Lesson
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            )}
          </Card>
        </main>
      </div>
    </div>
  );
}
