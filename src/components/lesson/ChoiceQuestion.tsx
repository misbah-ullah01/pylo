"use client";

import React, { useMemo } from "react";
import { CheckCircle2, CircleHelp, XCircle } from "lucide-react";
import { shuffledIndexes } from "@/lib/shuffle";

export interface ChoiceOption {
  label: string;
  explanation: string;
  isCode?: boolean;
}

/** One question. The learner can change their answer, and every answer explains itself. */
export function ChoiceQuestion({
  prompt,
  options,
  correctIndex,
  selected,
  onSelect,
  gentle = false,
}: {
  prompt: string;
  options: ChoiceOption[];
  correctIndex: number;
  selected: number | null;
  onSelect: (index: number) => void;
  /** For predictions: a different answer is interesting, not wrong. */
  gentle?: boolean;
}) {
  const order = useMemo(
    () => shuffledIndexes(options.length, prompt),
    [options.length, prompt],
  );

  return (
    <fieldset className="space-y-3 min-w-0">
      <legend className="text-lg font-bold text-ink mb-3 max-w-[60ch]">{prompt}</legend>
      {order.map((idx) => {
        const opt = options[idx];
        const chosen = selected === idx;
        const right = idx === correctIndex;
        const tone = !chosen
          ? "bg-surface border-outline-subtle hover:border-primary"
          : right
            ? "bg-success-bg border-success"
            : gentle
              ? "bg-gold-bg border-gold"
              : "bg-danger-soft border-danger";
        const Icon = right ? CheckCircle2 : gentle ? CircleHelp : XCircle;
        return (
          <button
            key={idx}
            type="button"
            aria-pressed={chosen}
            onClick={() => onSelect(idx)}
            className={`w-full text-left min-h-[48px] px-4 py-3 rounded-[var(--radius-md)] border cursor-pointer transition-colors ${tone}`}
          >
            <span className="flex items-start justify-between gap-3">
              <span className={`text-base text-ink ${opt.isCode ? "font-mono" : ""}`}>
                {opt.label}
              </span>
              {chosen && (
                <Icon
                  aria-hidden="true"
                  className={`w-5 h-5 mt-0.5 shrink-0 ${
                    right ? "text-success" : gentle ? "text-gold-text" : "text-danger"
                  }`}
                />
              )}
            </span>
            {chosen && (
              <span className="block mt-1.5 text-base text-ink-muted">{opt.explanation}</span>
            )}
          </button>
        );
      })}
    </fieldset>
  );
}
