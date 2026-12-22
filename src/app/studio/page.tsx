"use client";

import React, { useState } from "react";
import { Play, RotateCcw, Save, Square } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";

const sampleTurtleLines = [
  "import turtle",
  "",
  "t = turtle.Turtle()",
  "for side in range(4):",
  "    t.forward(80)",
  "    t.right(90)",
  'print("Garden bed ready!")',
];

export default function PlaygroundPage() {
  const [mode, setMode] = useState("python");
  const [statusMessage, setStatusMessage] = useState(
    "Ready! Code runs safely inside your browser.",
  );

  return (
    <div className="min-h-screen text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              Private Creative Studio • Local draft kept for 30 days
            </p>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold">
              Pylo Playground
            </h1>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="success"
              onClick={() =>
                setStatusMessage("Sample run complete: Garden bed ready!")
              }
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              Run
            </Button>
            <Button
              variant="danger"
              onClick={() => setStatusMessage("Stopped execution cleanly.")}
            >
              <Square className="w-4 h-4 fill-current" aria-hidden="true" />
              Stop
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                setStatusMessage("Draft saved in this browser for 30 days.")
              }
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              Save Draft
            </Button>
            <Button
              variant="ghost"
              onClick={() => setStatusMessage("Canvas reset.")}
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Workspace */}
          <div className="lg:col-span-7">
            <Tabs
              ariaLabel="Coding mode"
              activeId={mode}
              onChange={setMode}
              items={[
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
                          Pyodide Web Worker (Phase 2)
                        </span>
                      </div>
                      <div className="p-4 bg-code-bg text-[var(--text-on-code)] font-mono text-sm leading-relaxed min-h-[260px] overflow-x-auto">
                        {sampleTurtleLines.map((line, i) => (
                          <div key={i} className="flex gap-4">
                            <span
                              aria-hidden="true"
                              className="select-none text-slate-400 w-5 text-right shrink-0"
                            >
                              {i + 1}
                            </span>
                            <code>{line || " "}</code>
                          </div>
                        ))}
                      </div>
                    </Card>
                  ),
                },
                {
                  id: "blocks",
                  label: "Blocks + Live Python",
                  content: (
                    <Card className="space-y-4 min-h-[304px]">
                      <p className="text-sm font-extrabold text-ink-muted">
                        Blockly workspace preview (wired in Phase 2):
                      </p>
                      <div className="space-y-2.5">
                        <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-primary text-primary-fg font-display font-extrabold border-[2.5px] border-outline shadow-[var(--shadow-chunky-sm)]">
                          <span>repeat</span>
                          <span className="px-2 py-0.5 rounded-lg bg-surface text-ink border border-outline text-sm">
                            4
                          </span>
                          <span>times</span>
                        </div>
                        <div className="ml-6 pl-4 border-l-4 border-primary space-y-2.5">
                          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-warm text-warm-fg font-display font-extrabold border-[2.5px] border-outline shadow-[var(--shadow-chunky-sm)]">
                            <span>move forward</span>
                            <span className="px-2 py-0.5 rounded-lg bg-surface text-ink border border-outline text-sm">
                              80
                            </span>
                          </div>
                          <div>
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-warm text-warm-fg font-display font-extrabold border-[2.5px] border-outline shadow-[var(--shadow-chunky-sm)]">
                              <span>turn right</span>
                              <span className="px-2 py-0.5 rounded-lg bg-surface text-ink border border-outline text-sm">
                                90°
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ),
                },
              ]}
            />
          </div>

          {/* Drawing Canvas + Console Output */}
          <div className="lg:col-span-5 space-y-4">
            <Card className="space-y-3">
              <h2 className="text-lg font-display font-extrabold">
                Turtle Canvas Preview
              </h2>
              <div className="rounded-[var(--radius-md)] bg-surface-alt border-[2.5px] border-outline p-5 flex items-center justify-center min-h-[205px]">
                <svg
                  width="160"
                  height="160"
                  viewBox="0 0 160 160"
                  role="img"
                  aria-label="Turtle drawing of a square garden bed on a grid"
                >
                  {/* Subtle coordinate grid */}
                  {[40, 80, 120].map((pos) => (
                    <React.Fragment key={pos}>
                      <line
                        x1={pos}
                        y1="10"
                        x2={pos}
                        y2="150"
                        stroke="var(--border-subtle)"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1="10"
                        y1={pos}
                        x2="150"
                        y2={pos}
                        stroke="var(--border-subtle)"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                      />
                    </React.Fragment>
                  ))}
                  <rect
                    x="40"
                    y="40"
                    width="80"
                    height="80"
                    rx="6"
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Turtle arrow sprite */}
                  <polygon
                    points="40,28 52,40 40,52 34,40"
                    fill="var(--accent-warm)"
                    stroke="var(--border-chunky)"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </Card>

            <Card className="space-y-2">
              <h2 className="text-base font-display font-extrabold">Console</h2>
              <p
                role="status"
                className="p-3.5 rounded-[var(--radius-sm)] bg-code-bg text-[var(--text-on-code)] font-mono text-xs"
              >
                &gt; {statusMessage}
              </p>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
