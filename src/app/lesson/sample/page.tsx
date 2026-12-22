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

const sampleCode = `price = int(input())
count = int(input())
print(price * count)`;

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
      <Card tone="info" className="flex items-start gap-3.5">
        <PipMascot expression={pipExpression} size={72} />
        <div className="space-y-1.5 min-w-0">
          <p className="text-xs font-extrabold uppercase tracking-wider text-info-text">
            Pip says
          </p>
          <p className="text-sm font-bold text-ink">
            {runState === "passed"
              ? "Woohoo! All 3 mango shop tests passed! You earned 2 stars!"
              : runState === "error"
                ? "These kinds of values don't work together. Is one of them text? Try wrapping input() with int()."
                : hintIndex > 0
                  ? hints[hintIndex - 1]
                  : "Amina is helping at the Multan mango stall. Read the price of one mango, then how many mangoes, and print the total!"}
          </p>
          <p className="text-xs text-ink-muted">
            Tip: Leave <code>input()</code> empty so extra words are not printed.
          </p>
        </div>
      </Card>

      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-display font-extrabold">Exercise Checks</h2>
          <ProgressStars earned={runState === "passed" ? 2 : 0} size="sm" />
        </div>
        <ul className="space-y-2 text-sm">
          <li className="flex items-center justify-between gap-2 p-2.5 rounded-[var(--radius-sm)] bg-surface-alt border border-outline-subtle">
            <span className="font-mono text-xs">Input: 20, 3 → Output: 60</span>
            <CheckCircle2
              className={`w-4 h-4 shrink-0 ${
                runState === "passed" ? "text-success" : "text-ink-muted"
              }`}
              aria-hidden="true"
            />
          </li>
          <li className="flex items-center justify-between gap-2 p-2.5 rounded-[var(--radius-sm)] bg-surface-alt border border-outline-subtle">
            <span className="font-bold text-xs">Hidden test 1</span>
            <Lock className="w-4 h-4 text-ink-muted shrink-0" aria-hidden="true" />
          </li>
          <li className="flex items-center justify-between gap-2 p-2.5 rounded-[var(--radius-sm)] bg-surface-alt border border-outline-subtle">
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
          <Lightbulb className="w-4 h-4" aria-hidden="true" />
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
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 bg-surface-alt border-b-2 border-outline">
          <span className="font-display font-bold text-sm">
            Python Editor (Sample Preview)
          </span>
          <span className="text-xs font-bold text-ink-muted">
            Draft saved locally for 30 days
          </span>
        </div>
        <pre className="p-4 bg-code-bg text-[var(--text-on-code)] font-mono text-sm leading-relaxed overflow-x-auto">
          <code>{sampleCode}</code>
        </pre>
        <div className="p-3 bg-surface border-t-2 border-outline flex flex-wrap gap-2.5">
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

      <Card tone={runState === "error" ? "alt" : "default"} className="space-y-2">
        <h2 className="text-base font-display font-extrabold">Output</h2>
        {runState === "error" ? (
          <div className="space-y-2">
            <div className="p-3 rounded-[var(--radius-sm)] bg-danger-bg border-2 border-danger text-ink text-sm font-bold">
              Pip says: These kinds of values don&apos;t work together. Is one of
              them text?
            </div>
            <pre className="p-3 rounded-[var(--radius-sm)] bg-code-bg text-[var(--text-on-code)] font-mono text-xs overflow-x-auto">
              <code>TypeError: can&apos;t multiply sequence by non-int of type &apos;str&apos;</code>
            </pre>
          </div>
        ) : runState === "passed" ? (
          <pre className="p-3 rounded-[var(--radius-sm)] bg-code-bg text-[var(--text-on-code)] font-mono text-sm">
            <code>60</code>
          </pre>
        ) : (
          <p className="text-sm text-ink-muted">
            Press <strong>Run &amp; Check</strong> to test your Python code.
          </p>
        )}
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/map"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-[var(--radius-md)] bg-surface border-2 border-outline font-display font-bold text-sm hover:bg-surface-alt"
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
            className="flex items-center gap-1.5"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((step) => (
              <span
                key={step}
                className={`h-2.5 w-5 rounded-full border border-outline ${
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
