import React from "react";

interface CodeWindowProps {
  /** The name on the tab, like a file open in an editor. */
  file: string;
  children: React.ReactNode;
}

/** A dark panel that looks like a file open in a code editor. */
export function CodeWindow({ file, children }: CodeWindowProps) {
  return (
    <div className="rounded-[var(--radius-lg)] overflow-hidden bg-board text-chalk">
      <div className="bg-board-edge flex" aria-hidden="true">
        <span className="font-mono px-4 py-2 bg-board border-t-2 border-chalk-yellow">{file}</span>
      </div>
      {children}
    </div>
  );
}
