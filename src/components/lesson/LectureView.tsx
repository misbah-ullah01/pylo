"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PipMascot } from "@/components/ui/PipMascot";
import { ChoiceQuestion } from "@/components/lesson/ChoiceQuestion";
import { InlinePythonBox, type SharedRunnerHandle } from "@/components/lesson/InlinePythonBox";
import { LectureVisual } from "@/components/lesson/LectureVisual";
import { RichText } from "@/components/lesson/RichText";
import { ProgramPicture } from "@/components/lesson/ProgramPicture";
import type { Lecture, LectureVisual as Visual } from "@/data/lectureTypes";
import type { BlocksOffer } from "@/lib/blocks/groups";
import { pythonToBlocks } from "@/lib/blocks/pythonToBlocks";

interface LectureViewProps {
  lecture: Lecture;
  boxId: string;
  runner: SharedRunnerHandle;
  /** Blocks the samples may use, in the worlds that have them. */
  blocks?: BlocksOffer;
  /** Returning learners see everything at once. */
  startOpen: boolean;
  onSceneChange?: (index: number) => void;
  onFinished: () => void;
}

/** A sample you can run and change, with the line-by-line notes kept one tap away. */
function Sample({
  visual,
  boxId,
  runner,
  blocks,
}: {
  visual: Extract<Visual, { kind: "code" }>;
  boxId: string;
  runner: SharedRunnerHandle;
  blocks?: BlocksOffer;
}) {
  const notes = visual.code
    .split("\n")
    .map((line, i) => ({ line: line.trim(), note: visual.notes?.[i] }))
    .filter((n) => n.note);
  return (
    <div className="space-y-2">
      <InlinePythonBox
        boxId={boxId}
        label={visual.error ? "This one breaks on purpose" : "Try it"}
        starterCode={visual.code}
        runner={runner}
        blocks={blocks}
      />
      {visual.stdin && (
        <p className="text-ink-muted">
          When it asks, type{" "}
          {visual.stdin.map((v, i) => (
            <React.Fragment key={i}>
              {i > 0 && ", then "}
              <strong className="text-ink">{v || "nothing"}</strong>
            </React.Fragment>
          ))}
          , or anything you like.
        </p>
      )}
      {notes.length > 0 && (
        <details>
          <summary className="min-h-[44px] inline-flex items-center text-primary font-bold cursor-pointer">
            Explain each line
          </summary>
          <dl className="space-y-3 pt-1 pb-2">
            {notes.map((n, i) => (
              <div key={i}>
                <dt className="font-mono whitespace-pre-wrap [overflow-wrap:anywhere]">{n.line}</dt>
                <dd className="text-ink-muted">{n.note}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
    </div>
  );
}

/**
 * The taught part of a lesson: one column, read top to bottom. Parts appear one
 * at a time and stay on the page, so by the end the learner has a set of notes.
 */
export function LectureView({
  lecture,
  boxId,
  runner,
  blocks,
  startOpen,
  onSceneChange,
  onFinished,
}: LectureViewProps) {
  const total = lecture.scenes.length;
  // A new idea is met as blocks first. The samples after it are typed.
  const firstAsBlocks = lecture.scenes.findIndex(
    (s) => s.visual?.kind === "code" && !s.visual.error && pythonToBlocks(s.visual.code) !== null,
  );
  // Scenes shown so far. total + 1 means the closing notes are showing too.
  const [shown, setShown] = useState(startOpen ? total + 1 : 1);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const newestRef = useRef<HTMLElement | null>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    newestRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    newestRef.current?.focus({ preventScroll: true });
  }, [shown]);

  const goOn = () => {
    moved.current = true;
    onSceneChange?.(shown);
    setShown(shown + 1);
  };

  return (
    <div className="space-y-14 text-lg leading-relaxed">
      <header className="space-y-6">
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-[1.15]">{lecture.question}</h1>
        <div className="flex items-start gap-5 rounded-[var(--radius-lg)] bg-surface border border-outline-subtle px-5 py-4">
          <div className="min-w-0 space-y-1">
            <p className="font-mono text-lg text-success">
              <span aria-hidden="true"># </span>Why learn this now?
            </p>
            <p>{lecture.whyNow}</p>
          </div>
          <span className="hidden sm:block shrink-0">
            <PipMascot size={56} expression="happy" />
          </span>
        </div>
      </header>

      {lecture.scenes.slice(0, shown).map((scene, i) => {
        const newest = i === shown - 1;
        const needsAnswer = Boolean(scene.check) && answers[i] === undefined;
        return (
          <section
            key={scene.title}
            ref={newest ? newestRef : undefined}
            tabIndex={-1}
            aria-labelledby={`scene-${i}`}
            className="scroll-mt-20 lg:scroll-mt-8 outline-none space-y-5"
          >
            <h2 id={`scene-${i}`} className="font-display font-bold text-2xl sm:text-3xl leading-snug">
              {i + 1}. {scene.title}
            </h2>
            {scene.text.map((t) => (
              <p key={t}>
                <RichText>{t}</RichText>
              </p>
            ))}
            {scene.visual &&
              (scene.visual.kind === "code" ? (
                <Sample
                  visual={scene.visual}
                  boxId={`${boxId}-learn-${i}`}
                  runner={runner}
                  blocks={blocks && { ...blocks, first: blocks.first || i === firstAsBlocks }}
                />
              ) : (
                <LectureVisual visual={scene.visual} />
              ))}

            {scene.check && (
              <div className="pt-3 space-y-4">
                {scene.check.code && (
                  <ProgramPicture code={scene.check.code} start={blocks ? "blocks" : null} />
                )}
                <ChoiceQuestion
                  prompt={scene.check.q}
                  options={scene.check.options.map(([label, explanation]) => ({ label, explanation }))}
                  correctIndex={scene.check.answer}
                  selected={answers[i] ?? null}
                  onSelect={(o) => setAnswers((prev) => ({ ...prev, [i]: o }))}
                />
              </div>
            )}

            {newest && (
              <div className="flex flex-wrap items-center gap-4 pt-3">
                <Button size="lg" disabled={needsAnswer} onClick={goOn}>
                  Carry on
                  <ArrowDown className="w-5 h-5" aria-hidden="true" />
                </Button>
                <p className="text-ink-muted">
                  {needsAnswer ? "Answer the question first." : `Part ${i + 1} of ${total}`}
                </p>
              </div>
            )}
          </section>
        );
      })}

      {shown > total && (
        <section
          ref={newestRef}
          tabIndex={-1}
          aria-labelledby="lecture-notes"
          className="scroll-mt-20 lg:scroll-mt-8 outline-none space-y-6"
        >
          <h2 id="lecture-notes" className="font-display font-bold text-2xl sm:text-3xl">
            What to remember
          </h2>
          <ul className="space-y-2 list-disc pl-6 marker:text-primary">
            {lecture.recap.map((r) => (
              <li key={r}>
                <RichText>{r}</RichText>
              </li>
            ))}
          </ul>
          <p className="rounded-[var(--radius-lg)] bg-gold-bg px-5 py-4">
            <strong className="font-mono text-lg">Easy to mix up.</strong> Some people think: &ldquo;{lecture.myth.wrong}&rdquo;{" "}
            {lecture.myth.right}
          </p>
          <p className="rounded-[var(--radius-lg)] bg-info-bg px-5 py-4">
            <strong className="font-mono text-lg">In real life.</strong> {lecture.realLife}
          </p>
          <Button size="lg" onClick={onFinished}>
            Now try it: Predict
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </Button>
        </section>
      )}
    </div>
  );
}
