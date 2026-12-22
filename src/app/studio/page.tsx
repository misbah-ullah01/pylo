"use client";

import React, { useState } from "react";
import { Play, RotateCcw, Save, Square } from "lucide-react";
import { AppHeader } from "@/components/ui/AppHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";

const sampleTurtleCode = `import turtle

t = turtle.Turtle()
for side in range(4):
    t.forward(80)
    t.right(90)
print("Garden bed ready!")`;

export default function PlaygroundPage() {
  const [mode, setMode] = useState("python");
  const [statusMessage, setStatusMessage] = useState(
    "Ready! Code runs safely inside your browser.",
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <AppHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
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
                      <pre className="p-4 bg-code-bg text-[var(--text-on-code)] font-mono text-sm leading-relaxed min-h-[260px] overflow-x-auto">
                        <code>{sampleTurtleCode}</code>
                      </pre>
                    </Card>
                  ),
                },
                {
                  id: "blocks",
                  label: "Blocks + Live Python",
                  content: (
                    <Card className="space-y-3 min-h-[260px]">
                      <p className="text-sm font-bold text-ink-muted">
                        Blockly workspace preview (wired in Phase 2):
                      </p>
                      <div className="space-y-2">
                        <div className="inline-block px-4 py-2.5 rounded-xl bg-primary text-primary-fg font-display font-bold border-2 border-outline shadow-[var(--shadow-chunky-sm)]">
                          repeat 4 times
                        </div>
                        <div className="ml-6 flex flex-col items-start gap-2">
                          <div className="px-4 py-2 rounded-xl bg-warm text-warm-fg font-display font-bold border-2 border-outline">
                            move forward 80 steps
                          </div>
                          <div className="px-4 py-2 rounded-xl bg-warm text-warm-fg font-display font-bold border-2 border-outline">
                            turn right 90°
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
              <div className="rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline p-6 flex items-center justify-center min-h-[190px]">
                <svg
                  width="140"
                  height="140"
                  viewBox="0 0 140 140"
                  role="img"
                  aria-label="Turtle drawing of a green square garden bed"
                >
                  <rect
                    x="30"
                    y="30"
                    width="80"
                    height="80"
                    rx="4"
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="5"
                  />
                  <circle
                    cx="30"
                    cy="30"
                    r="8"
                    fill="var(--accent-warm)"
                    stroke="var(--border-chunky)"
                    strokeWidth="2.5"
                  />
                </svg>
              </div>
            </Card>

            <Card className="space-y-2">
              <h2 className="text-base font-display font-extrabold">Console</h2>
              <p
                role="status"
                className="p-3 rounded-[var(--radius-sm)] bg-code-bg text-[var(--text-on-code)] font-mono text-xs"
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
