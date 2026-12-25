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

  return (
    <div className="rounded-2xl border-2 border-outline-subtle bg-surface p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-primary flex items-center gap-1.5">
          <Cpu className="w-4 h-4" />
          Step-Through Theatre &amp; Variable Vault ({step + 1}/{frames.length})
        </p>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="md"
            onClick={() => setStep(0)}
            className="!min-h-[36px] !px-3 !text-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleNext}
            disabled={step >= frames.length - 1}
            className="!min-h-[36px] !px-3.5 !text-xs"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            {step >= frames.length - 1 ? "Done Stepping" : "Next Line"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        <div className="md:col-span-7 rounded-xl bg-[#0B1220] text-slate-100 p-3 font-mono text-xs sm:text-sm space-y-1 overflow-x-auto">
          {codeLines.map((line, idx) => {
            const active = current?.line === idx + 1;
            return (
              <div
                key={idx}
                className={`px-2.5 py-1 rounded-lg flex items-center gap-3 transition-colors ${
                  active
                    ? "bg-teal-500/25 border border-teal-400 text-white font-bold"
                    : "text-slate-300"
                }`}
              >
                <span className="text-slate-500 select-none w-4 text-right">
                  {idx + 1}
                </span>
                <span className="whitespace-pre">{line}</span>
              </div>
            );
          })}
        </div>

        <div className="md:col-span-5 space-y-3">
          <div className="p-3 rounded-xl bg-surface-alt border border-outline-subtle space-y-2">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink-muted">
              Variable Vault (Live Values)
            </p>
            {current && Object.keys(current.variables).length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {Object.entries(current.variables).map(([k, v]) => (
                  <div
                    key={k}
                    className="px-2.5 py-1.5 rounded-lg bg-surface border border-outline text-xs font-mono font-bold"
                  >
                    <span className="text-primary">{k}</span> ={" "}
                    <span className="text-warm">{v}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs font-semibold text-ink-muted">
                No variables created yet on this line.
              </p>
            )}
          </div>

          <div className="p-3 rounded-xl bg-info-bg border border-primary/40 text-xs sm:text-sm font-bold text-ink">
            {current?.note}
          </div>

          {current?.output && (
            <div className="p-2.5 rounded-xl bg-[#0B1220] text-emerald-300 font-mono text-xs">
              Output: {current.output}
            </div>
          )}
        </div>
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
    <div className="rounded-2xl border-2 border-outline-subtle bg-surface p-4 sm:p-5 space-y-4">
      <div className="flex items-start gap-3">
        <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-violet/15 border border-violet text-violet shrink-0">
          <Bot className="w-5 h-5" />
        </span>
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-violet">
            Catch the Bot • Guided Vibe Coding
          </p>
          <p className="text-sm font-extrabold text-ink mt-0.5">
            Request given to Bot: &ldquo;{config.request}&rdquo;
          </p>
        </div>
      </div>

      <pre className="p-3.5 rounded-xl bg-[#0B1220] text-slate-100 font-mono text-xs sm:text-sm overflow-x-auto border border-slate-700">
        {config.botCode}
      </pre>

      <div className="space-y-2">
        <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
          Step 1: What should you do with the bot&apos;s code?
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(
            [
              { id: "keep", label: "Keep As-Is (Correct)" },
              { id: "fix", label: "Fix a Bug" },
              { id: "reject", label: "Reject & Rewrite" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setVerdict(opt.id)}
              className={`min-h-[44px] px-3 rounded-xl border-2 text-xs sm:text-sm font-extrabold cursor-pointer transition-all ${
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
          <p className="text-xs font-bold text-danger">
            Look closely at the bot&apos;s code line by line — does it actually match every part of the request?
          </p>
        )}
      </div>

      {verdictCorrect && (
        <div className="space-y-2 pt-2 border-t border-outline-subtle">
          <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            Step 2: Why? (Rule: You can&apos;t keep code you can&apos;t explain!)
          </p>
          <div className="space-y-2">
            {config.reasons.map((r, idx) => {
              const selected = reasonIdx === idx;
              const ok = idx === config.correctReasonIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => chooseReason(idx)}
                  className={`w-full text-left p-3 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer flex items-center justify-between gap-2 ${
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
        <div className="p-3.5 rounded-xl bg-success-bg border-2 border-success text-xs sm:text-sm font-bold text-ink space-y-1">
          <p className="font-extrabold">Great catch! {config.explanation}</p>
          {config.fixedCode && (
            <pre className="mt-2 p-2.5 rounded-lg bg-[#0B1220] text-emerald-300 font-mono text-xs overflow-x-auto">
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
    <div className="rounded-2xl border-2 border-outline-subtle bg-surface p-4 space-y-3">
      <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
        Code Jigsaw • Put the lines in the right order
      </p>
      <p className="text-sm font-bold text-ink-muted">{config.prompt}</p>
      <div className="space-y-1.5">
        {lines.map((line, idx) => (
          <div
            key={`${line}-${idx}`}
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#0B1220] text-slate-100 font-mono text-xs sm:text-sm border border-slate-700"
          >
            <span className="whitespace-pre">{line}</span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => move(idx, -1)}
                disabled={idx === 0}
                aria-label="Move line up"
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
              >
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => move(idx, 1)}
                disabled={idx === lines.length - 1}
                aria-label="Move line down"
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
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
          <span className="text-xs font-extrabold text-success">
            Spot on! Every line is in the exact right order.
          </span>
        )}
        {checked === false && (
          <span className="text-xs font-extrabold text-danger">
            Not quite yet — trace which line must happen first!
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
  const allCorrect =
    chosen !== null && selectedRuleIdx === config.correctRuleIndex;

  return (
    <div className="rounded-2xl border-2 border-outline-subtle bg-surface p-4 space-y-4">
      <div className="flex items-center gap-2 text-primary font-extrabold text-xs uppercase tracking-wider">
        <ShieldCheck className="w-4 h-4" />
        Castle Guard Simulator
      </div>
      <p className="text-sm font-bold text-ink">{config.goal}</p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {config.ruleOptions.map((opt, idx) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => {
              setSelectedRuleIdx(idx);
              if (idx === config.correctRuleIndex) onSolved?.();
            }}
            className={`p-3 rounded-xl border-2 text-left text-xs font-mono font-bold cursor-pointer ${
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
                className={`p-2.5 rounded-xl border text-xs font-bold ${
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
        <p className="text-xs font-extrabold text-success">
          Every visitor got the exact right decision!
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
    <div className="rounded-2xl border-2 border-outline-subtle bg-surface p-4 space-y-3">
      <p className="text-xs font-extrabold uppercase tracking-wider text-violet flex items-center gap-1.5">
        <Sparkles className="w-4 h-4" />
        Prompt Pilot • Test Your Request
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
            className={`w-full text-left p-3 rounded-xl border-2 text-xs sm:text-sm font-bold cursor-pointer ${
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
        <div className="p-3 rounded-xl bg-[#0B1220] text-slate-100 space-y-1.5 text-xs">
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
    <div className="rounded-2xl border-2 border-outline-subtle bg-surface p-4 space-y-3">
      <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
        Train Pip&apos;s Eyes • Data &amp; Fairness Lab
      </p>
      <p className="text-sm font-bold text-ink">{config.scenario}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => setDataset("biased")}
          className={`p-3 rounded-xl border-2 text-left text-xs font-bold cursor-pointer ${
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
          className={`p-3 rounded-xl border-2 text-left text-xs font-bold cursor-pointer ${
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
          className={`p-3 rounded-xl border-2 text-xs sm:text-sm font-bold ${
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
