"use client";

import React, { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, Play, Square } from "lucide-react";
import { Blocks, ViewSwitch, type CodeView } from "@/components/playground/Blocks";
import { CodeEditor } from "@/components/playground/CodeEditor";
import { InteractiveConsole } from "@/components/playground/InteractiveConsole";
import { TurtleCanvas } from "@/components/playground/TurtleCanvas";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { PLAYGROUND_EXAMPLES } from "@/data/playgroundExamples";
import { ALL_GROUPS } from "@/lib/blocks/groups";
import { pythonToBlocks } from "@/lib/blocks/pythonToBlocks";
import { loadDraft, pruneExpiredDrafts, saveDraft } from "@/lib/playground/draftStorage";
import { usePyodideRunner } from "@/lib/playground/usePyodideRunner";

const PYTHON_DRAFT = "studio:python";
const BLOCKS_DRAFT = "studio:blocks";
const FIRST_PROGRAM = PLAYGROUND_EXAMPLES[0].code;

function readBlocksDraft(): object | null {
  try {
    return JSON.parse(loadDraft(BLOCKS_DRAFT) ?? "null");
  } catch {
    return null;
  }
}

export default function PlaygroundPage() {
  const [view, setView] = useState<CodeView>("blocks");
  const [python, setPython] = useState(FIRST_PROGRAM);
  const [blocksPython, setBlocksPython] = useState("");
  // The blocks to open, and a number that changes whenever new ones should load.
  const [opened, setOpened] = useState<{ n: number; blocks: object | null } | null>(null);
  // Edited since the last switch. Only then does switching carry the program over.
  const [edited, setEdited] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [before, setBefore] = useState<{ view: CodeView; python: string; blocks: object | null } | null>(null);
  const [big, setBig] = useState(false);
  const result = useRef<HTMLElement | null>(null);

  const { state: runner, runCode, stop, submitInput, clearOutput } = usePyodideRunner();

  useEffect(() => {
    pruneExpiredDrafts();
    const saved = loadDraft(PYTHON_DRAFT);
    if (saved !== null) setPython(saved);
    setOpened({ n: 0, blocks: readBlocksDraft() ?? pythonToBlocks(FIRST_PROGRAM) });
  }, []);

  const code = view === "blocks" ? blocksPython : python;
  const busy = runner.status === "running" || runner.status === "waiting-input";
  const draws = code.includes("turtle") || runner.turtleCommands.some((c) => c.op === "line");

  const run = () => {
    runCode(code);
    // On a phone the result is below the program, so bring it into view.
    if (window.innerWidth < 1024) result.current?.scrollIntoView({ behavior: "smooth" });
  };

  const changePython = (next: string) => {
    setPython(next);
    saveDraft(PYTHON_DRAFT, next);
    setEdited(true);
    setNote(null);
  };
  const loadBlocks = (blocks: object | null) => setOpened((o) => ({ n: (o?.n ?? 0) + 1, blocks }));

  const showAs = (next: CodeView) => {
    if (next === view) return;
    setNote(null);
    if (edited && next === "python") {
      setPython(blocksPython);
      saveDraft(PYTHON_DRAFT, blocksPython);
    } else if (next === "blocks") {
      const made = edited ? pythonToBlocks(python) : readBlocksDraft();
      if (!made && edited) {
        setNote("This program can't be shown as blocks. It has a typing mistake, or uses something there is no block for yet.");
        return;
      }
      loadBlocks(made ?? pythonToBlocks(FIRST_PROGRAM));
    }
    setEdited(false);
    setView(next);
  };

  /** Opens a program in whichever view is showing. */
  const openProgram = (label: string, source: string) => {
    setBefore({ view, python, blocks: readBlocksDraft() });
    if (view === "blocks") loadBlocks(pythonToBlocks(source));
    else {
      setPython(source);
      saveDraft(PYTHON_DRAFT, source);
    }
    setEdited(true);
    clearOutput();
    setNote(label);
  };
  const bringBack = () => {
    if (!before) return;
    setPython(before.python);
    saveDraft(PYTHON_DRAFT, before.python);
    loadBlocks(before.blocks);
    setView(before.view);
    setEdited(true);
    setBefore(null);
    setNote(null);
  };

  return (
    <div className={big ? "fixed inset-0 z-50 bg-canvas text-ink overflow-y-auto" : "min-h-screen text-ink"}>
      {!big && <AppHeader sticky={false} />}

      <main className="w-full max-w-[1500px] mx-auto px-4 sm:px-6 pt-8 pb-5 space-y-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h1 className="w-full sm:w-auto text-3xl font-display font-extrabold mr-auto">Playground</h1>
          <ViewSwitch view={view} onChange={showAs} />
          <select
            aria-label="Open an example"
            value=""
            onChange={(e) => {
              const pick = PLAYGROUND_EXAMPLES.find((x) => x.label === e.target.value);
              openProgram(pick ? `Opened: ${pick.label}.` : "A fresh start.", pick?.code ?? "");
            }}
            className="min-h-[44px] px-3 rounded-[var(--radius-md)] border border-outline bg-surface text-ink font-bold cursor-pointer"
          >
            <option value="" disabled>
              Open an example
            </option>
            {PLAYGROUND_EXAMPLES.map((x) => (
              <option key={x.label}>{x.label}</option>
            ))}
            <option>Empty program</option>
          </select>
          <div className="hidden lg:block">
            <Button variant="secondary" onClick={() => setBig(!big)}>
              {big ? <Minimize2 className="w-5 h-5" aria-hidden="true" /> : <Maximize2 className="w-5 h-5" aria-hidden="true" />}
              {big ? "Smaller" : "Full screen"}
            </Button>
          </div>
          {busy ? (
            <Button variant="danger" className="min-w-28" onClick={stop}>
              <Square className="w-5 h-5 fill-current" aria-hidden="true" />
              Stop
            </Button>
          ) : (
            <Button className="min-w-28" disabled={runner.status === "loading"} onClick={run}>
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              Run
            </Button>
          )}
        </div>

        {note && (
          <p role="status" className="flex flex-wrap items-center gap-x-3 px-4 py-1 rounded-[var(--radius-md)] bg-gold-bg text-gold-text">
            <span className="py-2">{note}</span>
            {before && (
              <button type="button" onClick={bringBack} className="min-h-[44px] font-bold underline cursor-pointer">
                Bring back my program
              </button>
            )}
          </p>
        )}

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_23rem] items-start">
          <section
            aria-label="Your program"
            className="min-w-0 rounded-[var(--radius-lg)] border border-outline bg-surface overflow-hidden"
          >
            {view === "blocks" ? (
              <div className={`${big ? "h-[calc(100dvh-7rem)]" : "h-[calc(100dvh-13rem)]"} min-h-[440px]`}>
                {opened && (
                  <Blocks
                    key={opened.n}
                    initial={opened.blocks}
                    groups={ALL_GROUPS}
                    size="fill"
                    onChange={(made, json, opening) => {
                      setBlocksPython(made);
                      if (opening && opened.n === 0) return;
                      saveDraft(BLOCKS_DRAFT, json);
                      if (!opening) {
                        setEdited(true);
                        setNote(null);
                      }
                    }}
                  />
                )}
              </div>
            ) : (
              <CodeEditor
                value={python}
                onChange={changePython}
                errorLine={runner.error?.lineNumber ?? null}
                ariaLabel="Playground Python editor"
                minHeight="460px"
              />
            )}
          </section>

          <aside ref={result} aria-label="Result" className="scroll-mt-4 min-w-0 space-y-4 lg:sticky lg:top-4">
            {draws && <TurtleCanvas commands={runner.turtleCommands} />}
            <InteractiveConsole runner={runner} onSubmitInput={submitInput} />
            {view === "blocks" && (
              <section aria-labelledby="live-python" className="rounded-[var(--radius-lg)] border border-outline bg-surface p-4 space-y-2">
                <h2 id="live-python" className="font-display font-bold text-lg">
                  Your blocks in Python
                </h2>
                <pre
                  data-testid="blockly-live-python"
                  className="font-mono text-base whitespace-pre-wrap [overflow-wrap:anywhere]"
                >
                  {blocksPython.trim() || "Drag a block in and its Python appears here."}
                </pre>
              </section>
            )}
            <p className="text-ink-muted">Your work is saved in this browser for 30 days.</p>
          </aside>
        </div>
      </main>
    </div>
  );
}
