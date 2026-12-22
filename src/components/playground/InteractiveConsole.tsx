"use client";

import React, { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PipMascot } from "@/components/ui/PipMascot";
import type { PyodideRunnerState } from "@/lib/playground/usePyodideRunner";

interface InteractiveConsoleProps {
  runner: PyodideRunnerState;
  onSubmitInput: (value: string) => void;
}

export function InteractiveConsole({
  runner,
  onSubmitInput,
}: InteractiveConsoleProps) {
  const [inputValue, setInputValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitInput(inputValue);
    setInputValue("");
  };

  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-display font-extrabold">Console Output</h2>
        <span
          data-testid="runner-status"
          className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-outline ${
            runner.status === "loading"
              ? "bg-gold-bg text-gold-text"
              : runner.status === "running" || runner.status === "waiting-input"
                ? "bg-info-bg text-info-text"
                : runner.status === "error"
                  ? "bg-danger-bg text-ink"
                  : "bg-success-bg text-ink"
          }`}
        >
          {runner.status === "loading"
            ? "Waking up Python…"
            : runner.status === "waiting-input"
              ? "Waiting for your input"
              : runner.status === "running"
                ? "Running…"
                : runner.status === "error"
                  ? "Runner Error"
                  : `Python ${runner.pythonVersion ?? ""} Ready`}
        </span>
      </div>

      {/* Blocking input() prompt */}
      {runner.status === "waiting-input" && (
        <form
          onSubmit={handleSubmit}
          className="p-3.5 rounded-[var(--radius-md)] bg-info-bg border-2 border-primary space-y-2.5 animate-pop-in"
          data-testid="input-prompt-form"
        >
          <label
            htmlFor="pylo-stdin-input"
            className="block text-sm font-extrabold text-ink"
          >
            {runner.inputPrompt || "Python is asking for input:"}
          </label>
          <div className="flex flex-wrap gap-2">
            <input
              id="pylo-stdin-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              autoFocus
              placeholder="Type your answer and press Enter…"
              className="flex-1 min-w-[160px] min-h-[44px] px-3.5 rounded-[var(--radius-sm)] bg-surface text-ink border-2 border-outline font-mono text-sm"
            />
            <Button type="submit" variant="primary">
              <Send className="w-4 h-4" aria-hidden="true" />
              Send
            </Button>
          </div>
        </form>
      )}

      {/* Friendly explanation ABOVE the real Python error */}
      {runner.error && (
        <div
          role="alert"
          data-testid="friendly-error-box"
          className="space-y-2.5 animate-pop-in"
        >
          <div className="p-3.5 rounded-[var(--radius-md)] bg-danger-bg border-2 border-danger flex items-start gap-3">
            <PipMascot expression="encouraging" size={56} />
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-extrabold uppercase tracking-wider text-ink">
                Pip says
                {runner.error.lineNumber
                  ? ` (Line ${runner.error.lineNumber})`
                  : ""}
              </p>
              <p className="text-sm font-extrabold text-ink">
                {runner.error.friendlyMessage}
              </p>
            </div>
          </div>
          <pre
            tabIndex={0}
            data-testid="raw-error-output"
            className="p-3 rounded-[var(--radius-sm)] bg-code-bg text-[var(--text-on-code)] font-mono text-xs overflow-x-auto whitespace-pre-wrap"
          >
            <code>{runner.error.rawError}</code>
          </pre>
        </div>
      )}

      {/* Stdout */}
      <pre
        role="status"
        tabIndex={0}
        data-testid="console-stdout"
        className="p-3.5 rounded-[var(--radius-sm)] bg-code-bg text-[var(--text-on-code)] font-mono text-xs sm:text-sm min-h-[76px] max-h-[240px] overflow-auto whitespace-pre-wrap"
      >
        <code>
          {runner.stdout
            ? runner.stdout
            : runner.status === "loading"
              ? "Loading Python in your browser…"
              : "Press Run to see output here."}
        </code>
      </pre>

      {runner.truncated && (
        <p
          data-testid="stdout-truncated-notice"
          className="text-xs font-extrabold px-3 py-1.5 rounded-[var(--radius-sm)] bg-gold-bg text-gold-text border border-outline"
        >
          Output reached the 10,000-character limit and was trimmed to keep your
          device fast.
        </p>
      )}
    </Card>
  );
}
