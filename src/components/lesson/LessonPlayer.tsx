"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Lightbulb, Lock, Volume2, VolumeX } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { ProgressStars } from "@/components/ui/ProgressStars";
import { linkPlain, linkSolid } from "@/components/ui/linkStyles";
import { ChoiceQuestion } from "@/components/lesson/ChoiceQuestion";
import {
  InlinePythonBox,
  type SharedRunnerHandle,
} from "@/components/lesson/InlinePythonBox";
import { LessonContents } from "@/components/lesson/LessonContents";
import { ProgramPicture } from "@/components/lesson/ProgramPicture";
import { LectureView } from "@/components/lesson/LectureView";
import { RobotMazeGame } from "@/components/lesson/RobotMazeGame";
import { plainText } from "@/components/lesson/RichText";
import {
  CastleGuardGame,
  CatchTheBotGame,
  CodeJigsawGame,
  PromptPilotGame,
  StepThroughTheatre,
  TrainPipsEyesGame,
} from "@/components/lesson/PrimmGames";
import {
  LESSONS_BY_ID,
  LESSON_SEQUENCE,
  type LessonData,
  isLessonUnlocked,
} from "@/data/curriculum";
import type { Lecture } from "@/data/lectureTypes";
import { blocksFor } from "@/lib/blocks/groups";
import { usePyodideRunner } from "@/lib/playground/usePyodideRunner";
import {
  createEmptyLearningState,
  loadLocalLearningState,
  saveLocalLessonCompletion,
  type ChildLearningState,
} from "@/lib/progress/localProgress";

type StepId = "learn" | "predict" | "investigate" | "modify" | "make" | "bot";

/** Each step tells the learner why they are being asked to do it. */
const STEP_INFO: Record<StepId, { label: string; title: string; why: string }> = {
  learn: { label: "Learn", title: "", why: "" },
  predict: {
    label: "Predict",
    title: "What will this program do?",
    why: "Read the code and take a guess. A wrong guess costs nothing.",
  },
  investigate: {
    label: "Investigate",
    title: "Look inside, one line at a time",
    why: "Press Next line and watch what Python does with each one.",
  },
  modify: {
    label: "Modify",
    title: "Change a program that already works",
    why: "Small changes are the safest way to start. Change it, then check your answer.",
  },
  make: {
    label: "Make",
    title: "Now write your own",
    why: "You know enough to do this. Take a hint whenever you want one.",
  },
  bot: {
    label: "Check the bot",
    title: "Would you trust this code?",
    why: "A robot helper wrote it. Sometimes it is right, and sometimes it is not.",
  },
};

const STEP_ORDER = Object.keys(STEP_INFO) as StepId[];

export function LessonPlayer({
  lesson,
  lecture,
}: {
  lesson: LessonData;
  lecture: Lecture;
}) {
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
  const [step, setStep] = useState<StepId>("learn");
  // Steps stay mounted once opened, so typed code survives moving between them.
  const [opened, setOpened] = useState<StepId[]>(["learn"]);
  const [sceneIndex, setSceneIndex] = useState(0);
  const topRef = useRef<HTMLDivElement | null>(null);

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
    setStep("learn");
    setOpened(["learn"]);
    setSceneIndex(0);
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
    const scene = lecture.scenes[sceneIndex];
    const words =
      step === "learn"
        ? scene
          ? [scene.title, ...scene.text]
          : ["What to remember.", ...lecture.recap]
        : step === "predict"
          ? [lesson.predict.prompt]
          : step === "make"
            ? [lesson.makeTask.goal]
            : step === "modify"
              ? lesson.modifyTasks.map((t) => t.instruction)
              : [STEP_INFO[step].title, STEP_INFO[step].why];
    const utter = new SpeechSynthesisUtterance(plainText(words.join(" ")));
    utter.lang = "en-US";
    utter.rate = 0.96;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  }, [lesson, lecture, sceneIndex, step, speaking]);

  const savedStars = (learning.completed[lesson.id] ?? 0) as 0 | 1 | 2 | 3;

  // Predict must happen before Run unlocks (plan B11 and B12).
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
  // Stars already saved keep their steps open when the learner comes back.
  const star1Done =
    savedStars >= 1 || (hasPredicted && ranExample && investigateAllCorrect);
  const star2Done = savedStars >= 2 || (star1Done && mod1Passed && mod2Passed);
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

  const stepState: Record<StepId, { done: boolean; locked: string | null }> = {
    learn: { done: opened.length > 1 || savedStars > 0, locked: null },
    predict: { done: savedStars >= 1 || (hasPredicted && ranExample), locked: null },
    investigate: {
      done: star1Done,
      locked:
        savedStars >= 1 || ranExample ? null : "Make a prediction and run the program first.",
    },
    modify: {
      done: star2Done,
      locked: star1Done ? null : "Answer all the Investigate questions correctly first.",
    },
    make: {
      done: savedStars >= 3 || star3Done,
      locked: star2Done ? null : "Finish both Modify tasks first.",
    },
    bot: {
      done: botChecked,
      locked: hasPredicted || savedStars >= 1 ? null : "Make a prediction first.",
    },
  };
  const isLocked = (id: StepId) => !canPreviewAll && stepState[id].locked !== null;

  const goTo = (id: StepId) => {
    if (isLocked(id)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
    setStep(id);
    setOpened((prev) => (prev.includes(id) ? prev : [...prev, id]));
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: "start" }));
  };

  const sampleBlocks = blocksFor(lesson, "sample");
  const taskBlocks = blocksFor(lesson, "task");

  const seqIndex = LESSON_SEQUENCE.indexOf(lesson.id);
  const previousLesson = LESSONS_BY_ID[LESSON_SEQUENCE[seqIndex - 1]];
  const nextLesson = lesson.nextLessonId ? LESSONS_BY_ID[lesson.nextLessonId] : undefined;

  // Wait for progress so locked steps never flash open (B20).
  if (!progressLoaded) {
    return (
      <div className="min-h-screen text-ink">
        <AppHeader sticky={false} />
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6 animate-pulse" aria-busy="true">
          <h1 className="font-display font-bold text-xl">{lesson.title}</h1>
          <div className="h-12 w-3/4 rounded-lg bg-surface-alt" />
          <div className="h-48 w-full rounded-lg bg-surface-alt" />
        </main>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen text-ink">
        <AppHeader />
        <main className="max-w-xl mx-auto px-4 py-16 space-y-5">
          <Lock className="w-8 h-8 text-ink-muted" aria-hidden="true" />
          <h1 className="text-3xl font-display font-bold">{lesson.title} is still locked</h1>
          <p className="text-lg text-ink-muted">
            It builds on{" "}
            <strong className="text-ink">{previousLesson?.title ?? "the lesson before it"}</strong>.
            Earn one star there and this lesson opens.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            {/* Only link straight to the previous lesson if the learner can open it. */}
            {previousLesson &&
            isLessonUnlocked(previousLesson.id, learning.completed, learning.placementWorld ?? 1) ? (
              <Link href={`/lesson/${previousLesson.id}`} className={linkSolid}>
                Open {previousLesson.title}
              </Link>
            ) : (
              <Link href="/map" className={linkSolid}>
                Back to the map
              </Link>
            )}
            <Link href="/placement" className={linkPlain}>
              Find my starting point
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const nextStep = STEP_ORDER[STEP_ORDER.indexOf(step) + 1] as StepId | undefined;

  const panel = (id: StepId, children: React.ReactNode) =>
    opened.includes(id) ? (
      <section key={id} hidden={step !== id} aria-label={STEP_INFO[id].label}>
        {id !== "learn" && (
          <div className="mb-8 space-y-3">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl">{STEP_INFO[id].title}</h1>
            <p className="text-lg text-ink-muted">{STEP_INFO[id].why}</p>
          </div>
        )}
        {children}
      </section>
    ) : null;

  const hintBox = (
    <div className="rounded-[var(--radius-lg)] border border-outline-subtle bg-surface p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display font-bold text-lg inline-flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-gold-text" aria-hidden="true" />
          Hints
        </h3>
        {hintLevel < 3 && (
          <Button variant="secondary" onClick={() => setHintLevel((v) => v + 1)}>
            {hintLevel === 0 ? "Give me a hint" : "A bit more help"}
          </Button>
        )}
      </div>
      {hintLevel === 0 ? (
        <p className="text-ink-muted">
          Three hints, each more direct than the last. Taking one does not cost a star.
        </p>
      ) : (
        <ol className="space-y-2 list-decimal pl-5">
          {lesson.hints.slice(0, hintLevel).map((h) => (
            <li key={h}>
              {h.includes("\n") ? (
                <pre className="font-mono text-base bg-code-bg text-chalk rounded-[var(--radius-md)] p-3 overflow-x-auto" tabIndex={0}>
                  {h}
                </pre>
              ) : (
                h
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );

  return (
    <div className="min-h-screen text-ink">
      <AppHeader sticky={false} />
      <div ref={topRef} />

      <div className="max-w-[66rem] mx-auto px-4 sm:px-6 lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <LessonContents
          lesson={lesson}
          completed={learning.completed}
          steps={STEP_ORDER.map((id) => ({
            id,
            label: STEP_INFO[id].label,
            active: step === id,
            done: stepState[id].done,
            locked: isLocked(id) ? stepState[id].locked : null,
          }))}
          onStep={(id) => goTo(id as StepId)}
          canOpen={(id) =>
            canPreviewAll || isLessonUnlocked(id, learning.completed, learning.placementWorld ?? 1)
          }
        />

      <main className="min-w-0 max-w-[44rem] pt-6 lg:pt-10 pb-16">
        <div className="flex items-center justify-between gap-4 mb-3">
          <p className="text-ink-muted">{lesson.title}</p>
          <button
            type="button"
            onClick={toggleReadAloud}
            className="inline-flex items-center gap-2 min-h-[44px] px-3 -mr-3 rounded-[var(--radius-md)] text-ink-muted hover:text-ink cursor-pointer shrink-0"
          >
            {speaking ? (
              <VolumeX className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Volume2 className="w-5 h-5" aria-hidden="true" />
            )}
            {speaking ? "Stop reading" : "Read aloud"}
          </button>
        </div>

        {panel(
          "learn",
          <LectureView
            key={lesson.id}
            lecture={lecture}
            boxId={lesson.id}
            runner={sharedRunner}
            blocks={sampleBlocks}
            startOpen={savedStars > 0}
            onSceneChange={setSceneIndex}
            onFinished={() => goTo("predict")}
          />,
        )}

        {panel(
          "predict",
          <div className="space-y-10">
            <div className="space-y-8">
              <ProgramPicture
                key={lesson.id}
                code={lesson.exampleCode}
                start={sampleBlocks ? (sampleBlocks.first ? "blocks" : "python") : null}
              />
              <ChoiceQuestion
                prompt={lesson.predict.prompt}
                options={lesson.predict.options}
                correctIndex={lesson.predict.correctIndex}
                selected={predictedIdx}
                onSelect={setPredictedIdx}
                gentle
              />
            </div>

            {(hasPredicted || canPreviewAll || savedStars > 0) && (
              <div className="space-y-5">
                <div className="max-w-[65ch] space-y-1">
                  <h2 className="font-display font-bold text-2xl">Now run it and compare</h2>
                  {predictedIdx !== null && (
                    <p className="text-lg text-ink-muted">
                      You predicted: {lesson.predict.options[predictedIdx]?.label}
                    </p>
                  )}
                </div>
                <InlinePythonBox
                  boxId={`${lesson.id}-run`}
                  label="The program"
                  blocks={sampleBlocks}
                  starterCode={lesson.exampleCode}
                  runner={sharedRunner}
                  showTurtle={lesson.exampleShowTurtle}
                  onRunComplete={() => setRanExample(true)}
                />
                {lesson.maze && (
                  <RobotMazeGame config={lesson.maze} onSolved={() => setRanExample(true)} />
                )}
                {lesson.castleGuard && (
                  <CastleGuardGame
                    config={lesson.castleGuard}
                    onSolved={() => setRanExample(true)}
                  />
                )}
                {lesson.jigsaw && (
                  <CodeJigsawGame config={lesson.jigsaw} onSolved={() => setRanExample(true)} />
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
          </div>,
        )}

        {panel(
          "investigate",
          <div className="space-y-12">
            <StepThroughTheatre
              codeLines={lesson.stepThrough.codeLines}
              frames={lesson.stepThrough.frames}
            />
            <div className="space-y-12">
              <div className="space-y-8 min-w-0">
                <h2 className="font-display font-bold text-2xl">Why does it do that?</h2>
                {lesson.investigateQuestions.map((q, i) => (
                  <ChoiceQuestion
                    key={q.prompt}
                    prompt={q.prompt}
                    options={q.options}
                    correctIndex={q.correctIndex}
                    selected={investigateAnswers[i] ?? null}
                    onSelect={(o) => setInvestigateAnswers((prev) => ({ ...prev, [i]: o }))}
                  />
                ))}
              </div>
              <div className="space-y-8 min-w-0">
                <h2 className="font-display font-bold text-2xl">Do you still remember?</h2>
                {lesson.reviewQuestions.map((q, i) => (
                  <ChoiceQuestion
                    key={q.prompt}
                    prompt={q.prompt.replace(/^(Review( \([^)]*\))?|Warm-up Check):\s*/, "")}
                    options={q.options}
                    correctIndex={q.correctIndex}
                    selected={reviewAnswers[i] ?? null}
                    onSelect={(o) => setReviewAnswers((prev) => ({ ...prev, [i]: o }))}
                  />
                ))}
              </div>
            </div>
          </div>,
        )}

        {panel(
          "modify",
          <div className="space-y-10">
            {lesson.modifyTasks.map((task, i) => {
              const passed = i === 0 ? mod1Passed : mod2Passed;
              // One job at a time: the second appears when the first is solved.
              if (i === 1 && !mod1Passed && savedStars < 2 && !canPreviewAll) return null;
              return (
                <div key={task.title} className="space-y-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display font-bold text-2xl">
                      {i + 1}. {task.title.replace(/^Modify \d+:\s*/, "")}
                    </h2>
                    {passed && (
                      <span className="text-success font-bold inline-flex items-center gap-1.5">
                        <Check className="w-5 h-5" aria-hidden="true" /> Done
                      </span>
                    )}
                  </div>
                  <p className="text-lg text-ink max-w-[65ch]">{task.instruction}</p>
                  <InlinePythonBox
                    boxId={`${lesson.id}-mod-${i}`}
                    label={i === 0 ? "First change" : "Second change"}
                    starterCode={task.starterCode}
                    runner={sharedRunner}
                    tests={task.tests}
                    methodCheck={task.methodCheck}
                    showTurtle={task.showTurtle}
                    blocks={taskBlocks}
                    onPass={() => (i === 0 ? setMod1Passed(true) : setMod2Passed(true))}
                  />
                </div>
              );
            })}
            {hintBox}
          </div>,
        )}

        {panel(
          "make",
          <div className="space-y-8">
            <p className="text-xl text-ink max-w-[60ch] border-l-4 border-gold pl-4">
              {lesson.makeTask.goal}
            </p>
            <InlinePythonBox
              boxId={`${lesson.id}-make`}
              label="Your program"
              starterCode={lesson.makeTask.starterCode}
              runner={sharedRunner}
              tests={lesson.makeTask.tests}
              methodCheck={lesson.makeTask.methodCheck}
              showTurtle={lesson.makeTask.showTurtle}
              blocks={taskBlocks}
              onPass={() => setMakePassed(true)}
              minHeight="150px"
            />
            {hintBox}
            {(makePassed || savedStars >= 3 || canPreviewAll) && (
            <div className="space-y-2">
              <label htmlFor="explain-line" className="block text-lg font-bold">
                {lesson.makeTask.explainPrompt}
              </label>
              <p id="explain-help" className="text-ink-muted">
                One sentence in your own words earns the third star. If you can explain it, you
                really know it.
              </p>
              <textarea
                id="explain-line"
                aria-describedby="explain-help"
                rows={3}
                value={explanationText}
                onChange={(e) => setExplanationText(e.target.value)}
                className="w-full max-w-3xl p-3 rounded-[var(--radius-md)] bg-surface border border-outline text-lg text-ink"
              />
              {star3Done && (
                <p role="status" className="text-success font-bold inline-flex items-center gap-1.5">
                  <Check className="w-5 h-5" aria-hidden="true" />
                  Solved and explained. That is all three stars.
                </p>
              )}
            </div>
            )}
          </div>,
        )}

        {panel(
          "bot",
          <CatchTheBotGame
            key={lesson.id}
            config={lesson.botCheck}
            onComplete={() => setBotChecked(true)}
          />,
        )}

        {step !== "learn" && (
          <div className="mt-14 pt-6 border-t border-outline-subtle space-y-5">
            <div className="flex items-center gap-3">
              <ProgressStars earned={earnedStars} size="md" />
              <p className="text-ink-muted">
                {earnedStars === 0
                  ? "Finish Investigate for your first star. It opens the next lesson."
                  : earnedStars === 1
                    ? "Finish both Modify tasks for the second star."
                    : earnedStars === 2
                      ? "Make your own program and explain it for the third star."
                      : "All three stars earned."}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {nextStep && isLocked(nextStep) && (
                <p className="text-ink-muted">{stepState[nextStep].locked}</p>
              )}
              {nextLesson && (earnedStars >= 1 || canPreviewAll) && (
                <Link
                  href={`/lesson/${nextLesson.id}`}
                  className={nextStep ? linkPlain : linkSolid}
                >
                  Next lesson: {nextLesson.title}
                </Link>
              )}
              {nextStep && (
                <Button size="lg" disabled={isLocked(nextStep)} onClick={() => goTo(nextStep)}>
                  {STEP_INFO[nextStep].label}
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Button>
              )}
            </div>
          </div>
        )}
      </main>
      </div>
    </div>
  );
}
