"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Lock,
  Play,
  Sparkles,
  Square,
} from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PipMascot, type PipExpression } from "@/components/ui/PipMascot";
import { ProgressStars } from "@/components/ui/ProgressStars";
import { Tabs } from "@/components/ui/Tabs";

const hints = [
  "What kind of thing does input() give you: text or a number?",
  'int() turns the text "20" into the number 20.',
  "For pens: price = int(input()). Do the same for the count, then use *.",
];

const codeLines = [
  "price = int(input())",
  "count = int(input())",
  "print(price * count)",
];

export default function SampleLessonPage() {
  const [hintIndex, setHintIndex] = useState(0);
  const [runState, setRunState] = useState<"idle" | "passed" | "error">("idle");
  const [mobileTab, setMobileTab] = useState("code");

  const pipExpression: PipExpression =
    runState === "passed"
      ? "cheering"
      : runState === "error"
        ? "encouraging"
        : hintIndex > 0
          ? "thinking"
          : "happy";

  const taskPanel = (
    <div className="space-y-4">
      <Card
        tone={runState === "passed" ? "gold" : "info"}
        className="flex items-start gap-4"
      >
        <PipMascot expression={pipExpression} size={78} animate />
        <div className="space-y-1.5 min-w-0">
          <p className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-info-text">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            Pip says
          </p>
          <p className="text-sm sm:text-base font-bold text-ink leading-snug">
            {runState === "passed"
              ? "Woohoo! All 3 mango shop tests passed! You earned 2 stars!"
              : runState === "error"
                ? "These kinds of values don't work together. Is one of them text? Try wrapping input() with int()."
                : hintIndex > 0
                  ? hints[hintIndex - 1]
                  : "Amina is helping at the Multan mango stall. Read the price of one mango, then how many mangoes, and print the total!"}
          </p>
          <p className="text-xs font-semibold text-ink-muted">
            Tip: Leave <code>input()</code> empty so extra words are not printed.
          </p>
        </div>
      </Card>

      <Card className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-display font-extrabold">Exercise Checks</h2>
          <ProgressStars earned={runState === "passed" ? 2 : 0} size="sm" />
        </div>
        <ul className="space-y-2 text-sm">
          <li
            className={`flex items-center justify-between gap-2 p-3 rounded-[var(--radius-sm)] border-2 transition-colors ${
              runState === "passed"
                ? "bg-success-bg border-success"
                : "bg-surface-alt border-outline-subtle"
            }`}
          >
            <span className="font-mono text-xs font-bold">
              Input: 20, 3 → Output: 60
            </span>
            <CheckCircle2
              className={`w-5 h-5 shrink-0 ${
                runState === "passed" ? "text-success" : "text-ink-muted"
              }`}
              aria-hidden="true"
            />
          </li>
          <li className="flex items-center justify-between gap-2 p-3 rounded-[var(--radius-sm)] bg-surface-alt border-2 border-outline-subtle">
            <span className="font-bold text-xs">Hidden test 1</span>
            <Lock className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
          </li>
          <li className="flex items-center justify-between gap-2 p-3 rounded-[var(--radius-sm)] bg-surface-alt border-2 border-outline-subtle">
            <span className="font-bold text-xs">Hidden test 2</span>
            <Lock className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
          </li>
        </ul>

        <Button
          variant="secondary"
          className="w-full"
          onClick={() => setHintIndex((prev) => Math.min(prev + 1, hints.length))}
          disabled={hintIndex >= hints.length}
        >
          <Lightbulb className="w-4 h-4 text-gold" aria-hidden="true" />
          {hintIndex === 0
            ? "Need a Hint? (0/3)"
            : hintIndex < hints.length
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

        <div className="p-4 bg-code-bg text-[var(--text-on-code)] font-mono text-sm leading-relaxed overflow-x-auto">
          {codeLines.map((line, i) => (
            <div key={i} className="flex gap-4">
              <span
                aria-hidden="true"
                className="select-none text-slate-400 w-5 text-right shrink-0"
              >
                {i + 1}
              </span>
              <code>{line}</code>
            </div>
          ))}
        </div>

        <div className="p-3.5 bg-surface border-t-2 border-outline flex flex-wrap gap-3">
          <Button variant="success" onClick={() => setRunState("passed")}>
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            Run &amp; Check
          </Button>
          <Button variant="danger" onClick={() => setRunState("idle")}>
            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
            Stop
          </Button>
          <Button variant="secondary" onClick={() => setRunState("error")}>
            <AlertTriangle className="w-4 h-4" aria-hidden="true" />
            Preview Friendly Error
          </Button>
        </div>
      </Card>

      <Card tone={runState === "error" ? "alt" : "default"} className="space-y-2.5">
        <h2 className="text-base font-display font-extrabold">Output</h2>
        {runState === "error" ? (
          <div className="space-y-2.5 animate-pop-in">
            <div className="p-3.5 rounded-[var(--radius-sm)] bg-danger-bg border-2 border-danger text-ink text-sm font-extrabold">
              Pip says: These kinds of values don&apos;t work together. Is one of
              them text?
            </div>
            <pre className="p-3 rounded-[var(--radius-sm)] bg-code-bg text-[var(--text-on-code)] font-mono text-xs overflow-x-auto">
              <code>
                TypeError: can&apos;t multiply sequence by non-int of type &apos;str&apos;
              </code>
            </pre>
          </div>
        ) : runState === "passed" ? (
          <div className="space-y-2 animate-pop-in">
            <pre className="p-3.5 rounded-[var(--radius-sm)] bg-code-bg text-[var(--text-on-code)] font-mono text-sm">
              <code>60</code>
            </pre>
            <p className="text-sm font-extrabold text-success">
              All visible &amp; hidden tests passed!
            </p>
          </div>
        ) : (
          <p className="text-sm font-semibold text-ink-muted">
            Press <strong>Run &amp; Check</strong> to test your Python code.
          </p>
        )}
      </Card>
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
                Mango Market Math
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

        {/* Mobile / Tablet Tabs */}
        <div className="lg:hidden">
          <Tabs
            ariaLabel="Lesson panels"
            activeId={mobileTab}
            onChange={setMobileTab}
            items={[
              { id: "task", label: "Task & Hints", content: taskPanel },
              { id: "code", label: "Code & Output", content: editorPanel },
            ]}
          />
        </div>

        {/* Desktop Split Pane */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">{taskPanel}</div>
          <div className="lg:col-span-7">{editorPanel}</div>
        </div>
      </main>
    </div>
  );
}
