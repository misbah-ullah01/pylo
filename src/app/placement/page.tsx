"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Compass, Sparkles } from "lucide-react";
import { useSession } from "@/components/auth/SessionProvider";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PipMascot } from "@/components/ui/PipMascot";
import { saveLocalPlacementWorld } from "@/lib/progress/localProgress";

const QUESTIONS = [
  {
    q: "1. A robot starts at square 0 and runs: Repeat 4x [Forward]. Which square does it stop on?",
    options: ["Square 4", "Square 1", "Square 5"],
    correct: 0,
  },
  {
    q: "2. If you put 'Turn Right' INSIDE a Repeat 4x loop vs OUTSIDE it, what changes?",
    options: [
      "Inside repeats the turn 4 times; outside turns only once at the end",
      "Nothing changes",
      "Outside makes it turn 4 times",
    ],
    correct: 0,
  },
  {
    q: "3. If stars = 2, what does 'if stars >= 3: Enter else: Wait' choose?",
    options: ["Wait", "Enter", "Both Enter and Wait"],
    correct: 0,
  },
  {
    q: "4. You start with coins = 5, then run coins = coins + 3. What is inside coins now?",
    options: ["8", "3", "53"],
    correct: 0,
  },
];

export default function PlacementCheckPage() {
  const router = useRouter();
  const { refreshSession } = useSession();
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const allAnswered = Object.keys(answers).length === QUESTIONS.length;
  const score = QUESTIONS.filter((q, i) => answers[i] === q.correct).length;
  const recommendedWorld = score >= 3 ? 4 : 1;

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
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <Card tone="gold" className="flex flex-col sm:flex-row items-center gap-4">
          <PipMascot expression={submitted ? "cheering" : "thinking"} size={84} animate />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-gold-text inline-flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" />
              5-Minute Placement Check
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
              Find Your Starting Point
            </h1>
            <p className="text-sm font-semibold mt-0.5">
              Already used Scratch or blocks before? Score 3 or 4 out of 4 to jump straight to{" "}
              <strong>World 4: Bridge to Python</strong>!
            </p>
          </div>
        </Card>

        {!submitted ? (
          <Card className="space-y-6">
            {QUESTIONS.map((item, idx) => (
              <div key={idx} className="space-y-2.5">
                <p className="text-sm sm:text-base font-extrabold text-ink">
                  {item.q}
                </p>
                <div className="space-y-2">
                  {item.options.map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [idx]: oIdx }))
                      }
                      className={`w-full text-left p-3 rounded-xl border-2 text-sm font-bold cursor-pointer transition-all ${
                        answers[idx] === oIdx
                          ? "bg-primary/15 border-primary text-ink"
                          : "bg-surface-alt border-outline-subtle hover:border-outline text-ink"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <Button
              variant="primary"
              size="lg"
              disabled={!allAnswered || saving}
              onClick={handleFinish}
              className="w-full"
            >
              {saving ? "Saving your starting point..." : "Check My Starting Point"}
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Card>
        ) : (
          <Card tone="info" className="text-center space-y-4 py-8">
            <CheckCircle2 className="w-12 h-12 text-success mx-auto" />
            <h2 className="text-2xl font-display font-extrabold">
              You Scored {score} / {QUESTIONS.length}!
            </h2>
            <p className="text-sm sm:text-base font-bold max-w-md mx-auto">
              {recommendedWorld === 4
                ? "You already know sequences, loops, conditions, and variables! We unlocked World 4: Bridge to Python for you (and you can still visit Worlds 1–3 anytime)."
                : "World 1: Robot Village is the perfect starting point to build rock-solid coding habits step by step!"}
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={() =>
                  router.push(
                    recommendedWorld === 4 ? "/lesson/w04-l01" : "/lesson/w01-l01",
                  )
                }
              >
                <Sparkles className="w-4 h-4" />
                Start {recommendedWorld === 4 ? "World 4: Bridge to Python" : "World 1: Robot Village"}
              </Button>
              <Link href="/map">
                <Button variant="secondary" size="lg">
                  Open World Map
                </Button>
              </Link>
            </div>
          </Card>
        )}
      </main>
    </div>
  );
}
