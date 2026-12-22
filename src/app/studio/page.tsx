"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Play, RotateCcw, Save, Sparkles, Square } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { CodeEditor } from "@/components/playground/CodeEditor";
import { InteractiveConsole } from "@/components/playground/InteractiveConsole";
import { TurtleCanvas } from "@/components/playground/TurtleCanvas";
import {
  clearDraft,
  loadDraft,
  pruneExpiredDrafts,
  saveDraft,
} from "@/lib/playground/draftStorage";
import { usePyodideRunner } from "@/lib/playground/usePyodideRunner";

const BlocklyWorkspace = dynamic(
  () =>
    import("@/components/playground/BlocklyWorkspace").then(
      (mod) => mod.BlocklyWorkspace,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[360px] rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline flex items-center justify-center font-display font-bold">
        Loading Blocks…
      </div>
    ),
  },
);

const STUDIO_PRESETS = [
  {
    id: "square",
    label: "Square Garden",
    code: `import turtle

t = turtle.Turtle()
t.color("#0d7a70")
for side in range(4):
    t.forward(70)
    t.right(90)
print("Garden bed ready!")
`,
  },
  {
    id: "star",
    label: "Golden Star",
    code: `import turtle

t = turtle.Turtle()
t.color("#f59e0b")
for point in range(5):
    t.forward(90)
    t.right(144)
print("Twinkle star drawn!")
`,
  },
  {
    id: "salam",
    label: "Say Salam",
    code: `print("Salam from Pylo!")
print("I am learning Python step by step.")
`,
  },
  {
    id: "ask-name",
    label: "Ask My Name",
    code: `name = input("What is your name? ")
print("Welcome to Pylo,", name + "!")
`,
  },
];

const DEFAULT_STUDIO_PYTHON = STUDIO_PRESETS[0].code;
const PYTHON_DRAFT_SCOPE = "studio:python";
const BLOCKS_DRAFT_SCOPE = "studio:blocks";

export default function PlaygroundPage() {
  const [mode, setMode] = useState("blocks");
  const [pythonCode, setPythonCode] = useState(DEFAULT_STUDIO_PYTHON);
  const [blocksPythonCode, setBlocksPythonCode] = useState("");
  const [savedBlocksJson, setSavedBlocksJson] = useState<string | null>(null);
  const [draftNotice, setDraftNotice] = useState<string | null>(null);

  const { state: runner, runCode, stop, submitInput, clearOutput } =
    usePyodideRunner();

  useEffect(() => {
    pruneExpiredDrafts();
    const savedPy = loadDraft(PYTHON_DRAFT_SCOPE);
    if (savedPy !== null) {
      setPythonCode(savedPy);
    }
    const savedBlocks = loadDraft(BLOCKS_DRAFT_SCOPE);
    if (savedBlocks !== null) {
      setSavedBlocksJson(savedBlocks);
    }
  }, []);

  const handlePythonChange = (next: string) => {
    setPythonCode(next);
    saveDraft(PYTHON_DRAFT_SCOPE, next);
  };

  const handleBlocksJsonChange = (json: string) => {
    saveDraft(BLOCKS_DRAFT_SCOPE, json);
  };

  const activeCode = mode === "blocks" ? blocksPythonCode : pythonCode;
  const isBusy =
    runner.status === "running" || runner.status === "waiting-input";

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              Private Creative Studio • Runs 100% in your browser • Draft saved
              locally for 30 days
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
              Pylo Playground
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="success"
              onClick={() => runCode(activeCode)}
              disabled={runner.status === "loading" || isBusy}
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              Run
            </Button>
            <Button variant="danger" onClick={stop} disabled={!isBusy}>
              <Square className="w-4 h-4 fill-current" aria-hidden="true" />
              Stop
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                saveDraft(PYTHON_DRAFT_SCOPE, pythonCode);
                setDraftNotice("Saved locally in this browser for 30 days.");
              }}
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              Save Draft
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                clearDraft(PYTHON_DRAFT_SCOPE);
                setPythonCode(DEFAULT_STUDIO_PYTHON);
                clearOutput();
                setDraftNotice("Reset to starter sketch.");
              }}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </Button>
          </div>
        </div>

        {/* Fun One-Click Interactive Presets */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-ink-muted mr-1">
            <Sparkles className="w-4 h-4 text-gold" aria-hidden="true" />
            Try an Idea:
          </span>
          {STUDIO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setMode("python");
                handlePythonChange(preset.code);
                setDraftNotice(`Loaded "${preset.label}" — press Run to try it!`);
              }}
              className="min-h-[44px] px-3.5 rounded-full bg-surface text-ink border-2 border-outline storybook-btn font-display font-extrabold text-xs sm:text-sm cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {draftNotice && (
          <p
            role="status"
            className="text-xs font-extrabold px-3.5 py-2 rounded-[var(--radius-sm)] bg-success-bg border-2 border-success text-ink inline-block"
          >
            {draftNotice}
          </p>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Workspace */}
          <div className="lg:col-span-7">
            <Tabs
              ariaLabel="Coding mode"
              activeId={mode}
              onChange={setMode}
              items={[
                {
                  id: "blocks",
                  label: "Blocks + Live Python",
                  content: (
                    <div className="space-y-4">
                      <BlocklyWorkspace
                        onCodeChange={setBlocksPythonCode}
                        savedWorkspaceJson={savedBlocksJson}
                        onWorkspaceJsonChange={handleBlocksJsonChange}
                      />
                      <Card padded={false} className="overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-2 bg-surface-alt border-b-2 border-outline">
                          <span className="font-display font-extrabold text-xs">
                            Live Generated Python (Read-Only)
                          </span>
                          <Button
                            variant="secondary"
                            className="text-xs px-3 py-1"
                            onClick={() => {
                              handlePythonChange(blocksPythonCode);
                              setMode("python");
                              setDraftNotice(
                                "Copied blocks Python into the Python editor!",
                              );
                            }}
                          >
                            Edit as Python
                          </Button>
                        </div>
                        <pre
                          tabIndex={0}
                          data-testid="blockly-live-python"
                          className="p-3.5 bg-code-bg text-[var(--text-on-code)] font-mono text-xs sm:text-sm overflow-x-auto whitespace-pre-wrap"
                        >
                          <code>
                            {blocksPythonCode.trim() ||
                              "# Drag blocks above to see Python code here!"}
                          </code>
                        </pre>
                      </Card>
                    </div>
                  ),
                },
                {
                  id: "python",
                  label: "Python Code",
                  content: (
                    <Card padded={false} className="overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-2.5 bg-surface-alt border-b-2 border-outline">
                        <span className="font-mono font-bold text-xs px-2.5 py-0.5 rounded-full bg-surface border border-outline">
                          garden_sketch.py
                        </span>
                        <span className="text-xs font-extrabold text-ink-muted">
                          5s limit • 10k char output cap
                        </span>
                      </div>
                      <CodeEditor
                        value={pythonCode}
                        onChange={handlePythonChange}
                        errorLine={runner.error?.lineNumber ?? null}
                        ariaLabel="Playground Python editor"
                        minHeight="280px"
                      />
                    </Card>
                  ),
                },
              ]}
            />
          </div>

          {/* Drawing Canvas + Interactive Console */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="space-y-3">
              <h2 className="text-lg font-display font-extrabold">
                Turtle Canvas
              </h2>
              <TurtleCanvas commands={runner.turtleCommands} />
            </Card>

            <InteractiveConsole
              runner={runner}
              onSubmitInput={submitInput}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
