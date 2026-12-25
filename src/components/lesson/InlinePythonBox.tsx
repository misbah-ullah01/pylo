"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Play, RotateCcw, Square, Terminal, XCircle } from "lucide-react";
import { CodeEditor } from "@/components/playground/CodeEditor";
import { TurtleCanvas } from "@/components/playground/TurtleCanvas";
import { Button } from "@/components/ui/Button";
import type {
  ExerciseTestCase,
  MethodCheckRules,
} from "@/lib/playground/types";
import type { PyodideRunnerState as HookState } from "@/lib/playground/usePyodideRunner";

export interface SharedRunnerHandle {
  state: HookState;
  activeBoxId: string | null;
  runForBox: (boxId: string, code: string) => void;
  checkForBox: (
    boxId: string,
    code: string,
    tests: ExerciseTestCase[],
    methodCheck?: MethodCheckRules,
  ) => void;
  stop: () => void;
  submitInput: (val: string) => void;
}

interface InlinePythonBoxProps {
  boxId: string;
  label?: string;
  starterCode: string;
  runner: SharedRunnerHandle;
  tests?: ExerciseTestCase[];
  methodCheck?: MethodCheckRules;
  showTurtle?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  onPass?: (code: string) => void;
  onRunComplete?: (stdout: string, code: string) => void;
  onCodeChange?: (code: string) => void;
  minHeight?: string;
}

export function InlinePythonBox({
  boxId,
  label = "Interactive Python Sandbox",
  starterCode,
  runner,
  tests,
  methodCheck,
  showTurtle = false,
  readOnly = false,
  disabled = false,
  disabledReason,
  onPass,
  onRunComplete,
  onCodeChange,
  minHeight = "140px",
}: InlinePythonBoxProps) {
  const [code, setCode] = useState(starterCode);
  const [localInput, setLocalInput] = useState("");
  const [hasPassed, setHasPassed] = useState(false);

  // Sync starterCode when switching lessons
  useEffect(() => {
    setCode(starterCode);
    setHasPassed(false);
  }, [starterCode, boxId]);

  const isThisBoxActive = runner.activeBoxId === boxId;
  const st = runner.state;
  const isBusy =
    isThisBoxActive && (st.status === "running" || st.status === "waiting-input");

  useEffect(() => {
    if (!isThisBoxActive) return;
    if (st.status === "ready") {
      if (tests && tests.length > 0 && st.allPassed && !hasPassed) {
        setHasPassed(true);
        onPass?.(code);
      } else if (!tests && !st.error && (st.stdout || st.turtleCommands.length > 0)) {
        onRunComplete?.(st.stdout, code);
      }
    }
  }, [isThisBoxActive, st.status, st.allPassed, st.error, st.stdout, st.turtleCommands.length, tests, hasPassed, onPass, onRunComplete, code]);

  const handleChange = (next: string) => {
    setCode(next);
    onCodeChange?.(next);
  };

  const needsTurtle =
    showTurtle ||
    code.includes("import turtle") ||
    (isThisBoxActive && st.turtleCommands.length > 0);

  return (
    <div className="rounded-2xl border-2 border-outline-subtle bg-surface overflow-hidden shadow-sm">
      {/* Slim editor bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-surface-alt border-b border-outline-subtle">
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-ink truncate">
            {label}
          </span>
          {hasPassed && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-bg text-ink text-[11px] font-extrabold border border-outline">
              <CheckCircle2 className="w-3 h-3 text-success" />
              Passed
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {!readOnly && (
            <button
              type="button"
              onClick={() => handleChange(starterCode)}
              className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-lg bg-surface text-ink-muted hover:text-ink border border-outline-subtle text-xs font-bold cursor-pointer"
              title="Reset code to starter"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          )}
          {isBusy ? (
            <Button variant="danger" size="md" onClick={runner.stop} className="!min-h-[36px] !px-3 !text-xs">
              <Square className="w-3.5 h-3.5 fill-current" />
              Stop
            </Button>
          ) : (
            <>
              <Button
                variant={tests ? "secondary" : "success"}
                size="md"
                disabled={disabled || st.status === "loading"}
                onClick={() => runner.runForBox(boxId, code)}
                className="!min-h-[36px] !px-3.5 !text-xs"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {st.status === "loading" ? "Loading Python..." : "Run Python"}
              </Button>
              {tests && tests.length > 0 && (
                <Button
                  variant="primary"
                  size="md"
                  disabled={disabled || st.status === "loading"}
                  onClick={() => runner.checkForBox(boxId, code, tests, methodCheck)}
                  className="!min-h-[36px] !px-3.5 !text-xs"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Check Answer
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {disabled && disabledReason && (
        <div className="px-3.5 py-2 bg-gold-bg/60 border-b border-outline-subtle text-xs font-extrabold text-gold-text">
          {disabledReason}
        </div>
      )}

      {/* Editor + Output split */}
      <div className={`grid grid-cols-1 ${needsTurtle ? "lg:grid-cols-12" : "md:grid-cols-12"}`}>
        <div className={`${needsTurtle ? "lg:col-span-7" : "md:col-span-7"} border-b md:border-b-0 md:border-r border-outline-subtle`}>
          <div style={{ minHeight }}>
            <CodeEditor
              value={code}
              onChange={readOnly ? () => {} : handleChange}
              errorLine={isThisBoxActive ? (st.error?.lineNumber ?? null) : null}
              ariaLabel={label}
            />
          </div>
        </div>

        <div className={`${needsTurtle ? "lg:col-span-5" : "md:col-span-5"} bg-[#0B1220] text-[#E6EDF7] p-3 flex flex-col gap-2.5`}>
          <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            <span>Output</span>
            {st.pythonVersion && <span>Python {st.pythonVersion}</span>}
          </div>

          {needsTurtle && (
            <div className="rounded-xl overflow-hidden border border-slate-700 bg-white">
              <TurtleCanvas commands={isThisBoxActive ? st.turtleCommands : []} />
            </div>
          )}

          {isThisBoxActive && st.status === "waiting-input" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runner.submitInput(localInput);
                setLocalInput("");
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={localInput}
                onChange={(e) => setLocalInput(e.target.value)}
                placeholder={st.inputPrompt || "Type input and press Enter..."}
                className="flex-1 min-h-[38px] px-2.5 rounded-lg bg-slate-800 border border-teal-400 text-sm text-white font-mono"
                autoFocus
              />
              <button
                type="submit"
                className="px-3 rounded-lg bg-teal-600 text-white text-xs font-extrabold cursor-pointer"
              >
                Send
              </button>
            </form>
          )}

          <pre className="font-mono text-xs sm:text-sm whitespace-pre-wrap break-words flex-1 min-h-[76px] max-h-[220px] overflow-y-auto text-emerald-300">
            {isThisBoxActive && st.stdout
              ? st.stdout
              : "Press Run Python to see the output here."}
          </pre>

          {isThisBoxActive && st.error && (
            <div className="p-2.5 rounded-xl bg-rose-950/90 border border-rose-500/70 text-xs space-y-1">
              <p className="font-extrabold text-rose-200">
                Pip says: {st.error.friendlyMessage}
              </p>
              <p className="font-mono text-[11px] text-rose-300/90 break-words">
                {st.error.errorType}
                {st.error.lineNumber ? ` (line ${st.error.lineNumber})` : ""}
              </p>
            </div>
          )}

          {isThisBoxActive && st.methodFeedback && (
            <div className="p-2.5 rounded-xl bg-amber-950/90 border border-amber-400/70 text-xs font-bold text-amber-100">
              Pip says: {st.methodFeedback}
            </div>
          )}

          {isThisBoxActive && st.testResults && st.testResults.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-slate-800">
              {st.testResults.map((tr) => (
                <div
                  key={tr.index}
                  className="flex items-center justify-between text-xs font-bold"
                >
                  <span className="text-slate-300">
                    {tr.hidden ? `Hidden test ${tr.index + 1}` : `Test ${tr.index + 1}`}
                  </span>
                  {tr.passed ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Passed
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-rose-400">
                      <XCircle className="w-3.5 h-3.5" />
                      {tr.hidden ? "Try another input" : "Check output"}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
