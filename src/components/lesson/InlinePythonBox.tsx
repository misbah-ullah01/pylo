"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Play, Square, XCircle } from "lucide-react";
import { Blocks, ViewSwitch, type CodeView } from "@/components/playground/Blocks";
import { CodeEditor } from "@/components/playground/CodeEditor";
import { TurtleCanvas } from "@/components/playground/TurtleCanvas";
import { Button } from "@/components/ui/Button";
import type { BlocksOffer } from "@/lib/blocks/groups";
import { pythonToBlocks } from "@/lib/blocks/pythonToBlocks";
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
  /** Lets the learner build the program from blocks as well. */
  blocks?: BlocksOffer;
}

export function InlinePythonBox({
  boxId,
  label = "Python",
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
  minHeight,
  blocks,
}: InlinePythonBoxProps) {
  const [code, setCode] = useState(starterCode);
  const [localInput, setLocalInput] = useState("");
  const [hasPassed, setHasPassed] = useState(false);


  // Offered only when the starting program can be shown both ways.
  const canUseBlocks = useMemo(
    () => Boolean(blocks) && !readOnly && pythonToBlocks(starterCode) !== null,
    [blocks, readOnly, starterCode],
  );
  const [view, setView] = useState<CodeView>(canUseBlocks && blocks?.first ? "blocks" : "python");
  const [opened, setOpened] = useState(() => ({ n: 0, blocks: pythonToBlocks(starterCode) }));
  const [blocksNote, setBlocksNote] = useState(false);

  const openBlocks = (from: string) => {
    const made = pythonToBlocks(from);
    if (made) setOpened((o) => ({ n: o.n + 1, blocks: made }));
    return made !== null;
  };
  const showAs = (next: CodeView) => {
    const ok = next === "python" || openBlocks(code);
    setBlocksNote(!ok);
    if (ok) setView(next);
  };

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

  const drew = st.turtleCommands.some((c) => c.op === "line");
  const needsTurtle =
    showTurtle ||
    code.includes("import turtle") ||
    (isThisBoxActive && drew);

  const lineCount = starterCode.split("\n").length;
  const height = minHeight ?? `${Math.max(2, lineCount) * 28 + 28}px`;

  return (
    <div className="rounded-[var(--radius-lg)] border border-outline bg-surface overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 px-4 py-2 border-b border-outline-subtle [&_button]:whitespace-nowrap">
        <p className="mr-auto font-bold text-ink inline-flex items-center gap-2">
          {label}
          {hasPassed && <CheckCircle2 className="w-5 h-5 text-success" aria-label="Passed" />}
        </p>
        {canUseBlocks && <ViewSwitch view={view} onChange={showAs} />}
        {isBusy ? (
          <Button variant="danger" onClick={runner.stop}>
            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
            Stop
          </Button>
        ) : (
          <>
            <Button
              variant={tests ? "secondary" : "primary"}
              disabled={disabled || st.status === "loading"}
              onClick={() => runner.runForBox(boxId, code)}
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              {st.status === "loading" ? "Waking up Python" : "Run"}
            </Button>
            {tests && tests.length > 0 && (
              <Button
                variant="primary"
                disabled={disabled || st.status === "loading"}
                onClick={() => runner.checkForBox(boxId, code, tests, methodCheck)}
              >
                Check my answer
              </Button>
            )}
          </>
        )}
      </div>

      {disabled && disabledReason && (
        <p className="px-4 py-2 bg-gold-bg text-gold-text border-b border-outline-subtle">{disabledReason}</p>
      )}

      {blocksNote && (
        <p role="status" className="px-4 py-2 bg-gold-bg text-gold-text border-b border-outline-subtle">
          This program can&apos;t be shown as blocks. Check it for a typing mistake, or carry on in Python.
        </p>
      )}

      {canUseBlocks && blocks && view === "blocks" ? (
        <>
          <Blocks
            key={`${boxId}-${opened.n}`}
            initial={opened.blocks}
            groups={blocks.groups}
            onChange={(python, _json, opening) => {
              if (!opening) handleChange(python);
            }}
          />
          <details className="border-t border-outline-subtle px-4">
            <summary className="min-h-[44px] flex items-center text-primary font-bold cursor-pointer">
              See it in Python
            </summary>
            <pre className="pb-4 font-mono text-base whitespace-pre-wrap [overflow-wrap:anywhere]">{code.trim()}</pre>
          </details>
        </>
      ) : (
        <CodeEditor
          value={code}
          onChange={readOnly ? () => {} : handleChange}
          errorLine={isThisBoxActive ? (st.error?.lineNumber ?? null) : null}
          ariaLabel={label}
          minHeight={height}
        />
      )}

      {!readOnly && code !== starterCode && (
        <div className="flex justify-end px-1 border-t border-outline-subtle">
          <button
            type="button"
            onClick={() => {
              handleChange(starterCode);
              openBlocks(starterCode);
            }}
            className="min-h-[44px] px-3 text-ink-muted hover:text-ink cursor-pointer"
          >
            Start over
          </button>
        </div>
      )}

      {needsTurtle && (isThisBoxActive || showTurtle) && (
        <div className="border-t border-outline-subtle bg-white flex justify-center">
          <div className="w-full max-w-[380px]">
            <TurtleCanvas commands={isThisBoxActive ? st.turtleCommands : []} />
          </div>
        </div>
      )}

      <div>
        <div className="bg-code-bg text-slate-100 px-4 py-3 flex flex-col gap-2.5">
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
                aria-label={st.inputPrompt || "Type your input"}
                placeholder={st.inputPrompt || "Type here, then press Enter"}
                className="flex-1 min-h-[44px] px-2.5 rounded-lg bg-white/10 border border-chalk-dim text-sm text-white font-mono"
                autoFocus
              />
              <button
                type="submit"
                className="px-3 rounded-lg min-h-[44px] bg-chalk-yellow text-[#10293a] text-sm font-extrabold cursor-pointer"
              >
                Send
              </button>
            </form>
          )}

          <pre className="font-mono text-base whitespace-pre-wrap break-words max-h-[300px] overflow-y-auto" aria-live="polite">
            {isThisBoxActive && st.stdout ? (
              st.stdout
            ) : (
              <span className="text-chalk-dim">
                {isThisBoxActive && st.status === "waiting-input"
                  ? "Python is waiting for you to type."
                  : isThisBoxActive && st.status === "running"
                    ? "Running..."
                    : isThisBoxActive && st.status === "ready"
                      ? drew ? "The drawing is finished." : "Nothing printed."
                      : "Press Run to see what Python says."}
              </span>
            )}
          </pre>

          {isThisBoxActive && st.error && (
            <div className="p-2.5 rounded-xl bg-rose-950/90 border border-rose-500/70 text-sm space-y-1">
              <p className="font-extrabold text-rose-200">
                {st.error.friendlyMessage}
              </p>
              <p className="font-mono text-sm text-rose-300/90 break-words">
                {st.error.errorType}
                {st.error.lineNumber ? ` (line ${st.error.lineNumber})` : ""}
              </p>
            </div>
          )}

          {isThisBoxActive && st.methodFeedback && (
            <div className="p-2.5 rounded-xl bg-amber-950/90 border border-amber-400/70 text-sm font-bold text-amber-100">
              {st.methodFeedback}
            </div>
          )}

          {isThisBoxActive && st.testResults && st.testResults.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-white/15">
              {st.testResults.map((tr) => (
                <div
                  key={tr.index}
                  className="flex items-center justify-between text-sm font-bold"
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
