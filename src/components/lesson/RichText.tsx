import React from "react";

/** Renders the two marks lecture prose may use: `code` and **bold**. */
export function RichText({ children }: { children: string }) {
  return (
    <>
      {children.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).map((part, i) => {
        if (part.length > 2 && part.startsWith("`")) {
          return (
            <code
              key={i}
              className="font-mono text-[0.92em] px-1 py-0.5 rounded bg-surface-alt text-ink [overflow-wrap:anywhere]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.length > 4 && part.startsWith("**")) {
          return (
            <strong key={i} className="font-bold text-ink">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return part;
      })}
    </>
  );
}

export function plainText(text: string): string {
  return text.replace(/`|\*\*/g, "");
}
