"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { PipMascot } from "@/components/ui/PipMascot";
import { linkPlain, linkSolid } from "@/components/ui/linkStyles";
import { CURRICULUM_WORLDS } from "@/data/curriculum";
import { saveLocalPlacementWorld } from "@/lib/progress/localProgress";
import { shuffledIndexes } from "@/lib/shuffle";

/** One question for each idea taught before Choice Castle. The first option is right. */
const QUESTIONS = [
  {
    q: "print shows things on the screen. What does this show?",
    code: "print(\"2 + 3\")",
    options: ["2 + 3", "5", "\"2 + 3\""],
    correct: 0,
  },
  {
    q: "And this one?",
    code: "print(10 - 2 * 3)",
    options: ["4", "24", "10 - 2 * 3"],
    correct: 0,
  },
  {
    q: "What does this program show?",
    code: "coins = 5\ncoins = coins + 3\nprint(coins)",
    options: ["8", "5", "coins"],
    correct: 0,
  },
  {
    q: "The user types 4. What does this show?",
    code: "n = input()\nprint(n + n)",
    options: ["44", "8", "n + n"],
    correct: 0,
  },
  {
    q: "What does this program show?",
    code: "a = 2\nb = a\na = 10\nprint(b)",
    options: ["2", "10", "a"],
    correct: 0,
  },
];

/** Learners who pass skip the three worlds these questions cover. */
const PASS = 4;
const SKIP_TO = 4;

export default function PlacementCheckPage() {
  const { refreshSession } = useSession();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const allAnswered = Object.keys(answers).length === QUESTIONS.length;
  const score = QUESTIONS.filter((q, i) => answers[i] === q.correct).length;
  const recommendedWorld = score >= PASS ? SKIP_TO : 1;

  const handleFinish = async () => {
    setSaving(true);
    try {
      saveLocalPlacementWorld(recommendedWorld);
      await fetch("/api/placement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ placementWorld: recommendedWorld }),
      }).catch(() => {});
      await refreshSession();
      setSubmitted(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-10 pb-16 space-y-10">
        {!submitted ? (
          <>
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl font-display font-extrabold">
                Find your starting point
              </h1>
              <p className="text-lg text-ink-muted max-w-[60ch]">
                Five short questions about print and variables. If you have typed some Python before,
                you may already know the first three worlds. Get four right and you can start at
                World {SKIP_TO}, {CURRICULUM_WORLDS[SKIP_TO - 1].title}. Not sure about one? Just guess.
              </p>
            </div>

            <ol className="space-y-9">
              {QUESTIONS.map((item, idx) => (
                <li key={item.code}>
                  <fieldset className="space-y-2.5 min-w-0">
                    <legend className="text-lg font-bold mb-3">
                      {idx + 1}. {item.q}
                    </legend>
                    <pre className="mb-3 px-4 py-3 rounded-[var(--radius-md)] border border-outline-subtle bg-surface font-mono text-base whitespace-pre-wrap">
                      {item.code}
                    </pre>
                    {shuffledIndexes(item.options.length, item.code).map((oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        aria-pressed={answers[idx] === oIdx}
                        onClick={() => setAnswers((prev) => ({ ...prev, [idx]: oIdx }))}
                        className={`w-full text-left min-h-[48px] px-4 py-3 rounded-[var(--radius-md)] border text-base cursor-pointer ${
                          answers[idx] === oIdx
                            ? "bg-info-bg border-primary"
                            : "bg-surface border-outline-subtle hover:border-primary"
                        }`}
                      >
                        {item.options[oIdx]}
                      </button>
                    ))}
                  </fieldset>
                </li>
              ))}
            </ol>

            <div className="flex flex-wrap items-center gap-4">
              <Button size="lg" disabled={!allAnswered || saving} onClick={handleFinish}>
                {saving ? "Saving" : "See where to start"}
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Button>
              {!allAnswered && (
                <p className="text-ink-muted">
                  {Object.keys(answers).length} of {QUESTIONS.length} answered
                </p>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <PipMascot expression="cheering" size={96} />
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold">
              Start at World {recommendedWorld}
            </h1>
            <p className="text-lg text-ink-muted max-w-[60ch]">
              You got {score} of {QUESTIONS.length} right.{" "}
              {recommendedWorld === SKIP_TO
                ? "You already know print and variables, so you can go straight to making choices. The first three worlds stay open if you want to look something up."
                : "World 1 is the right place. It builds the ideas these questions ask about, one at a time."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/lesson/${CURRICULUM_WORLDS[recommendedWorld - 1].lessonIds[0]}`}
                className={linkSolid}
              >
                Start World {recommendedWorld}
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </Link>
              <Link href="/map" className={linkPlain}>
                Open the world map
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
