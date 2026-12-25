"use client";

import dynamic from "next/dynamic";

/** Blockly is large and needs a browser, so it loads only when blocks are on the page. */
export const Blocks = dynamic(
  () => import("@/components/playground/BlocklyWorkspace").then((m) => m.BlocklyWorkspace),
  { ssr: false, loading: () => <p className="p-5 text-ink-muted">Getting the blocks</p> },
);

export type CodeView = "blocks" | "python";

/** One program, two ways to look at it. */
export function ViewSwitch({ view, onChange }: { view: CodeView; onChange: (v: CodeView) => void }) {
  return (
    <div role="group" aria-label="Show as" className="inline-flex rounded-[var(--radius-md)] border border-outline overflow-hidden">
      {(["blocks", "python"] as const).map((v) => (
        <button
          key={v}
          type="button"
          aria-pressed={view === v}
          onClick={() => onChange(v)}
          className={`min-h-[44px] px-4 font-bold cursor-pointer ${
            view === v ? "bg-info-bg text-ink underline decoration-2 underline-offset-4" : "bg-surface text-ink-muted hover:text-ink"
          }`}
        >
          {v === "blocks" ? "Blocks" : "Python"}
        </button>
      ))}
    </div>
  );
}
