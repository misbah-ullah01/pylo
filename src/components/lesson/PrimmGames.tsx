"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bot,
  CheckCircle2,
  Cpu,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { shuffledIndexes } from "@/lib/shuffle";
import type {
  BotCheckConfig,
  CastleGuardConfig,
  JigsawConfig,
  PromptPilotConfig,
  StepThroughFrame,
  TrainClassifierConfig,
} from "@/data/curriculum";

// ============================================================================
// G2 + G8: Step-Through Theatre & Variable Vault
// ============================================================================
export function StepThroughTheatre({
  codeLines,
  frames,
  onFinished,
}: {
  codeLines: string[];
  frames: StepThroughFrame[];
  onFinished?: () => void;
}) {
  const [step, setStep] = useState(0);
  const current = frames[step] ?? frames[0];

  const handleNext = () => {
    const next = Math.min(frames.length - 1, step + 1);
    setStep(next);
    if (next === frames.length - 1) onFinished?.();
  };

  const done = step >= frames.length - 1;

  return (
    <div className="rounded-[var(--radius-lg)] border border-outline bg-surface overflow-hidden">
      <div className="px-3 py-3 font-mono text-[1.0625rem] overflow-x-auto">
        {codeLines.map((line, idx) => {
          const active = current?.line === idx + 1;
          return (
            <div
              key={idx}
              aria-current={active ? "step" : undefined}
              className={`px-2 py-1 rounded-md flex items-center gap-3 ${active ? "bg-gold-bg text-ink font-bold" : "text-ink"}`}
            >
              <span className="text-ink-muted select-none w-5 text-right" aria-hidden="true">
                {active ? "▶" : idx + 1}
              </span>
              <span className="whitespace-pre">{line || " "}</span>
            </div>
          );
        })}
      </div>

      <div aria-live="polite" className="border-t border-outline-subtle px-5 py-4 space-y-3">
        <p className="text-lg">{current?.note}</p>
        {current && Object.keys(current.variables).length > 0 && (
          <ul aria-label="What the variables hold" className="flex flex-wrap gap-2">
            {Object.entries(current.variables).map(([k, v]) => (
              <li key={k} className="px-3 py-1 rounded-md border border-outline font-mono">
                {k} = <strong>{v}</strong>
              </li>
            ))}
          </ul>
        )}
      </div>
      {current?.output && (
        <pre className="bg-code-bg text-chalk px-5 py-3 font-mono whitespace-pre-wrap">{current.output}</pre>
      )}

      <div className="border-t border-outline-subtle px-4 py-3 flex items-center gap-3">
        <p className="mr-auto text-ink-muted">
          Step {step + 1} of {frames.length}
        </p>
        {step > 0 && (
          <Button variant="secondary" onClick={() => setStep(0)}>
            Start over
          </Button>
        )}
        {!done && <Button onClick={handleNext}>Next line</Button>}
      </div>
    </div>
  );
}

// ============================================================================
// G4: Catch the Bot (Guided Vibe Coding in EVERY Lesson!)
// ============================================================================
export function CatchTheBotGame({
  config,
  onComplete,
}: {
  config: BotCheckConfig;
  onComplete?: () => void;
}) {
  const [verdict, setVerdict] = useState<"keep" | "fix" | "reject" | null>(null);
  const [reasonIdx, setReasonIdx] = useState<number | null>(null);

  const verdictCorrect = verdict === config.correctVerdict;
  const reasonCorrect = reasonIdx === config.correctReasonIndex;
  const fullySolved = verdictCorrect && reasonCorrect;

  const chooseReason = (idx: number) => {
    setReasonIdx(idx);
    if (verdict === config.correctVerdict && idx === config.correctReasonIndex) {
      onComplete?.();
    }
  };

  return (
    <div className="rounded-2xl border border-outline-subtle bg-surface p-4 sm:p-6 space-y-4">
      <div className="flex items-start gap-3">
        <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-violet/15 border border-violet text-violet shrink-0">
          <Bot className="w-5 h-5" />
        </span>
        <div>
          <p className="text-sm font-extrabold text-ink mt-0.5">
            The bot was asked: &ldquo;{config.request}&rdquo;
          </p>
        </div>
      </div>

      <pre className="p-3.5 rounded-xl bg-code-bg text-slate-100 font-mono text-base overflow-x-auto border border-transparent">
        {config.botCode}
      </pre>

      <div className="space-y-2">
        <p className="text-sm font-extrabold text-ink-muted">
          What would you do with this code?
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              { id: "keep", label: "Keep it as it is" },
              { id: "fix", label: "Fix a bug in it" },
              { id: "reject", label: "Throw it out" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setVerdict(opt.id)}
              className={`min-h-[44px] px-3 rounded-xl border text-base font-extrabold cursor-pointer transition-all ${
                verdict === opt.id
                  ? opt.id === config.correctVerdict
                    ? "bg-success-bg border-success text-ink"
                    : "bg-danger-soft border-danger text-ink"
                  : "bg-surface-alt border-outline-subtle hover:border-outline text-ink"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        {verdict && !verdictCorrect && (
          <p className="text-sm font-bold text-danger">
            Look closely at the bot&apos;s code line by line — does it actually match every part of the request?
          </p>
        )}
      </div>

      {verdictCorrect && (
        <div className="space-y-2 pt-2 border-t border-outline-subtle">
          <p className="text-sm font-extrabold text-ink-muted">
            Why?
          </p>
          <div className="space-y-2">
            {shuffledIndexes(config.reasons.length, config.request).map((idx) => {
              const r = config.reasons[idx];
              const selected = reasonIdx === idx;
              const ok = idx === config.correctReasonIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => chooseReason(idx)}
                  className={`w-full text-left p-3 rounded-xl border text-base font-bold cursor-pointer flex items-center justify-between gap-2 ${
                    selected
                      ? ok
                        ? "bg-success-bg border-success text-ink"
                        : "bg-danger-soft border-danger text-ink"
                      : "bg-surface-alt border-outline-subtle hover:border-outline text-ink"
                  }`}
                >
                  <span>{r}</span>
                  {selected &&
                    (ok ? (
                      <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-danger shrink-0" />
                    ))}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {fullySolved && (
        <div className="p-3.5 rounded-xl bg-success-bg border border-success text-base font-bold text-ink space-y-1">
          <p className="font-extrabold">{config.explanation}</p>
          {config.fixedCode && (
            <pre className="mt-2 p-2.5 rounded-lg bg-code-bg text-emerald-300 font-mono text-sm overflow-x-auto">
              {config.fixedCode}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// G6: Code Jigsaw (Parsons Ordering Puzzle)
// ============================================================================
export function CodeJigsawGame({
  config,
  onSolved,
}: {
  config: JigsawConfig;
  onSolved?: () => void;
}) {
  const [lines, setLines] = useState<string[]>(config.scrambledLines);
  const [checked, setChecked] = useState<boolean | null>(null);

  const move = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= lines.length) return;
    const copy = [...lines];
    const [item] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, item);
    setLines(copy);
    setChecked(null);
  };

  const checkOrder = () => {
    const ok =
      lines.length === config.correctOrder.length &&
      lines.every((l, i) => l === config.correctOrder[i]);
    setChecked(ok);
    if (ok) onSolved?.();
  };

  return (
    <div className="rounded-2xl border border-outline-subtle bg-surface p-4 sm:p-6 space-y-3">
      <p className="text-sm font-extrabold text-primary">
        Put the lines in the right order
      </p>
      <p className="text-sm font-bold text-ink-muted">{config.prompt}</p>
      <div className="space-y-1.5">
        {lines.map((line, idx) => (
          <div
            key={`${line}-${idx}`}
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-code-bg text-slate-100 font-mono text-base border border-transparent"
          >
            <span className="whitespace-pre">{line}</span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                aria-label="Move line up"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded bg-white/10 hover:bg-white/20 disabled:opacity-40 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={idx === lines.length - 1}
                aria-label="Move line down"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded bg-white/10 hover:bg-white/20 disabled:opacity-40 cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <Button variant="primary" size="md" onClick={checkOrder}>
          Check Order
        </Button>
        {checked === true && (
          <span className="text-sm font-extrabold text-success">
            That order works.
          </span>
        )}
        {checked === false && (
          <span className="text-sm font-extrabold text-danger">
            Not yet. Which line has to happen first?
          </span>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// G7: Castle Guard (If/Else Rule Tester)
// ============================================================================
export function CastleGuardGame({
  config,
  onSolved,
}: {
  config: CastleGuardConfig;
  onSolved?: () => void;
}) {
  const [selectedRuleIdx, setSelectedRuleIdx] = useState<number | null>(null);
  const chosen = selectedRuleIdx !== null ? config.ruleOptions[selectedRuleIdx] : null;
  const ruleOrder = shuffledIndexes(config.ruleOptions.length, config.goal);
  const allCorrect =
    chosen !== null && selectedRuleIdx === config.correctRuleIndex;

  return (
    <div className="rounded-2xl border border-outline-subtle bg-surface p-4 sm:p-6 space-y-4">
      <div className="flex items-center gap-2 text-primary font-extrabold text-sm">
        <ShieldCheck className="w-4 h-4" />
        Castle guard
      </div>
      <p className="text-sm font-bold text-ink">{config.goal}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {ruleOrder.map((idx) => [config.ruleOptions[idx], idx] as const).map(([opt, idx]) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => {
              setSelectedRuleIdx(idx);
              if (idx === config.correctRuleIndex) onSolved?.();
            }}
            className={`p-3 rounded-xl border text-left text-sm font-mono font-bold cursor-pointer ${
              selectedRuleIdx === idx
                ? idx === config.correctRuleIndex
                  ? "bg-success-bg border-success text-ink"
                  : "bg-danger-soft border-danger text-ink"
                : "bg-surface-alt border-outline-subtle hover:border-outline text-ink"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {chosen && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {config.visitors.map((v) => {
            const allowed = chosen.allowedVisitors.includes(v.name);
            const expected = v.shouldEnter;
            const match = allowed === expected;
            return (
              <div
                key={v.name}
                className={`p-2.5 rounded-xl border text-sm font-bold ${
                  match
                    ? "bg-success-bg/50 border-success"
                    : "bg-danger-soft/70 border-danger"
                }`}
              >
                <p className="font-extrabold">{v.name}</p>
                <p className="text-ink-muted">{v.traits}</p>
                <p className="mt-1">
                  Guard says: <strong>{allowed ? "Enter" : "Stop"}</strong>{" "}
                  ({match ? "Right!" : "Wrong decision"})
                </p>
              </div>
            );
          })}
        </div>
      )}

      {allCorrect && (
        <p className="text-sm font-extrabold text-success">
          Every visitor got the right decision.
        </p>
      )}
    </div>
  );
}

// ============================================================================
// G13: Prompt Pilot (Vague vs Clear Prompt Simulator)
// ============================================================================
export function PromptPilotGame({
  config,
  onSolved,
}: {
  config: PromptPilotConfig;
  onSolved?: () => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const chosen = selected !== null ? config.prompts[selected] : null;

  return (
    <div className="rounded-2xl border border-outline-subtle bg-surface p-4 sm:p-6 space-y-3">
      <p className="text-sm font-extrabold text-violet flex items-center gap-1.5">
        <Sparkles className="w-4 h-4" />
        Which request works best?
      </p>
      <p className="text-sm font-bold text-ink">{config.goal}</p>
      <div className="space-y-2">
        {config.prompts.map((p, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              setSelected(idx);
              if (p.isClear) onSolved?.();
            }}
            className={`w-full text-left p-3 rounded-xl border text-base font-bold cursor-pointer ${
              selected === idx
                ? p.isClear
                  ? "bg-success-bg border-success text-ink"
                  : "bg-gold-bg border-warm text-ink"
                : "bg-surface-alt border-outline-subtle hover:border-outline text-ink"
            }`}
          >
            &ldquo;{p.text}&rdquo;
          </button>
        ))}
      </div>
      {chosen && (
        <div className="p-3 rounded-xl bg-code-bg text-slate-100 space-y-1.5 text-sm">
          <p className="font-extrabold text-teal-300">Bot Result:</p>
          <pre className="font-mono whitespace-pre-wrap">{chosen.botOutput}</pre>
          <p className="font-bold text-amber-300">{chosen.feedback}</p>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// G14: Train Pip's Eyes (Classifier & Bias Lab)
// ============================================================================
export function TrainPipsEyesGame({
  config,
  onSolved,
}: {
  config: TrainClassifierConfig;
  onSolved?: () => void;
}) {
  const [dataset, setDataset] = useState<"biased" | "balanced" | null>(null);

  return (
    <div className="rounded-2xl border border-outline-subtle bg-surface p-4 sm:p-6 space-y-3">
      <p className="text-sm font-extrabold text-primary">
        Train a fruit sorter
      </p>
      <p className="text-sm font-bold text-ink">{config.scenario}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setDataset("biased")}
          className={`p-3 rounded-xl border text-left text-sm font-bold cursor-pointer ${
            dataset === "biased"
              ? "bg-danger-soft border-danger"
              : "bg-surface-alt border-outline-subtle hover:border-outline"
          }`}
        >
          <p className="font-extrabold text-sm">Dataset A (Unbalanced)</p>
          <p className="text-ink-muted mt-0.5">{config.biasedSummary}</p>
        </button>
        <button
          type="button"
          onClick={() => {
            setDataset("balanced");
            onSolved?.();
          }}
          className={`p-3 rounded-xl border text-left text-sm font-bold cursor-pointer ${
            dataset === "balanced"
              ? "bg-success-bg border-success"
              : "bg-surface-alt border-outline-subtle hover:border-outline"
          }`}
        >
          <p className="font-extrabold text-sm">Dataset B (Balanced)</p>
          <p className="text-ink-muted mt-0.5">{config.balancedSummary}</p>
        </button>
      </div>
      {dataset && (
        <div
          className={`p-3 rounded-xl border text-base font-bold ${
            dataset === "balanced"
              ? "bg-success-bg border-success text-ink"
              : "bg-danger-soft border-danger text-ink"
          }`}
        >
          {dataset === "balanced" ? config.balancedResult : config.biasedResult}
        </div>
      )}
    </div>
  );
}
