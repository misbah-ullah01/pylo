"use client";

import React, { useMemo, useState } from "react";
import { Blocks, ViewSwitch, type CodeView } from "@/components/playground/Blocks";
import { pythonToBlocks } from "@/lib/blocks/pythonToBlocks";

/** A program to read and think about. It can't be run or changed. */
export function ProgramPicture({ code, start }: { code: string; start: CodeView | null }) {
  const blocks = useMemo(() => (start ? pythonToBlocks(code) : null), [code, start]);
  const [view, setView] = useState<CodeView>(start ?? "python");
  const asBlocks = blocks !== null && view === "blocks";
  return (
    <div className="rounded-[var(--radius-lg)] border border-outline bg-surface overflow-hidden">
      {blocks && (
        <div className="flex justify-end px-3 py-2 border-b border-outline-subtle">
          <ViewSwitch view={view} onChange={setView} />
        </div>
      )}
      {asBlocks && <Blocks key={code} initial={blocks} groups={[]} picture />}
      <pre
        className={
          asBlocks
            ? "sr-only"
            : "px-5 py-4 font-mono text-[1.0625rem] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]"
        }
      >
        {code}
      </pre>
    </div>
  );
}
