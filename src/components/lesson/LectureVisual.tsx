"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ArrowDown, CornerLeftUp, Flag, Mountain, Play } from "lucide-react";
import type { LectureVisual as AnyVisual } from "@/data/lectureTypes";

/** Code samples are runnable boxes instead; see LectureView. */
export type Visual = Exclude<AnyVisual, { kind: "code" }>;

const boardButton =
  "inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-[var(--radius-md)] bg-chalk-yellow text-[#1d2a12] font-bold text-base cursor-pointer hover:brightness-105 disabled:opacity-50 disabled:cursor-default";

/** Teaching visuals, drawn on the classroom board. */
export function LectureVisual({ visual }: { visual: Visual }) {
  return (
    <div className="rounded-[var(--radius-lg)] bg-board border border-board-edge text-chalk p-4 sm:p-5 min-w-0">
      {visual.kind === "robot" && <RobotBoard visual={visual} />}
      {visual.kind === "flow" && <FlowBoard visual={visual} />}
      {visual.kind === "boxes" && <BoxesBoard visual={visual} />}
      {visual.kind === "compare" && <CompareBoard visual={visual} />}
      {visual.kind === "bars" && <BarsBoard visual={visual} />}
    </div>
  );
}

type Of<K extends Visual["kind"]> = Extract<Visual, { kind: K }>;

const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];
const STEP_NAMES: Record<string, string> = { F: "Forward", L: "Turn left", R: "Turn right" };

interface RobotFrame {
  x: number;
  y: number;
  /** Quarter turns, not wrapped, so the arrow always spins the short way. */
  turns: number;
  bumped?: string;
}

function robotFrames(v: Of<"robot">): RobotFrame[] {
  const rocks = new Set(v.rocks ?? []);
  const frames: RobotFrame[] = [{ x: v.start[0], y: v.start[1], turns: v.start[2] }];
  for (const cmd of v.program) {
    const { x, y, turns } = frames[frames.length - 1];
    if (cmd !== "F") {
      frames.push({ x, y, turns: turns + (cmd === "R" ? 1 : -1) });
      continue;
    }
    const dir = ((turns % 4) + 4) % 4;
    const nx = x + DX[dir];
    const ny = y + DY[dir];
    const blocked =
      rocks.has(`${nx},${ny}`) || nx < 0 || ny < 0 || nx >= v.size || ny >= v.size;
    if (blocked) {
      frames.push({ x, y, turns, bumped: `${nx},${ny}` });
      break;
    }
    frames.push({ x: nx, y: ny, turns });
  }
  return frames;
}

function RobotBoard({ visual }: { visual: Of<"robot"> }) {
  const frames = useMemo(() => robotFrames(visual), [visual]);
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = frames.length - 1;

  useEffect(() => {
    if (!playing) return;
    if (at >= last) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setAt((n) => n + 1), 650);
    return () => window.clearTimeout(t);
  }, [playing, at, last]);

  const frame = frames[at];
  const trail = new Set(frames.slice(0, at + 1).map((f) => `${f.x},${f.y}`));
  const cell = 100 / visual.size;

  return (
    <div className="space-y-4">
      <div
        role="img"
        aria-label={`Robot on a ${visual.size} by ${visual.size} board, now on square ${frame.x}, ${frame.y}`}
        className="relative mx-auto w-full max-w-[300px] aspect-square"
      >
        {Array.from({ length: visual.size * visual.size }, (_, i) => {
          const x = i % visual.size;
          const y = Math.floor(i / visual.size);
          const key = `${x},${y}`;
          return (
            <div
              key={key}
              className="absolute p-[3px]"
              style={{ left: `${x * cell}%`, top: `${y * cell}%`, width: `${cell}%`, height: `${cell}%` }}
            >
              <div
                className={`w-full h-full rounded-md border flex items-center justify-center transition-colors ${
                  frame.bumped === key
                    ? "border-[#ffb9a8] bg-[#7a2f22]"
                    : trail.has(key)
                      ? "border-chalk-dim bg-board-line"
                      : "border-board-line"
                }`}
              >
                {visual.rocks?.includes(key) && <Mountain className="w-1/2 h-1/2 text-chalk-dim" />}
                {visual.goal === key && <Flag className="w-1/2 h-1/2 text-chalk-yellow" />}
              </div>
            </div>
          );
        })}
        <div
          className="absolute flex items-center justify-center transition-[left,top] duration-300"
          style={{
            left: `${frame.x * cell}%`,
            top: `${frame.y * cell}%`,
            width: `${cell}%`,
            height: `${cell}%`,
          }}
        >
          <svg
            viewBox="0 0 24 24"
            className="w-3/5 h-3/5 transition-transform duration-300"
            style={{ transform: `rotate(${frame.turns * 90}deg)` }}
            aria-hidden="true"
          >
            <path
              d="M4 5 21 12 4 19l3.6-7z"
              fill="var(--chalk)"
              stroke="var(--board-edge)"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <p className="flex flex-wrap justify-center gap-1.5 text-sm">
        {visual.program.split("").map((cmd, i) => (
          <span
            key={i}
            className={`px-2 py-0.5 rounded transition-colors ${
              i === at - 1 ? "bg-chalk-yellow text-[#1d2a12]" : i < at ? "text-chalk" : "text-chalk-dim"
            }`}
          >
            {STEP_NAMES[cmd]}
          </span>
        ))}
      </p>
      <p aria-live="polite" className="text-center min-h-[1.5rem] text-chalk-yellow">
        {frame.bumped ? "Bump! It stops here, and the rest never runs." : ""}
      </p>

      <div className="flex justify-center">
        <button
          type="button"
          className={boardButton}
          disabled={playing}
          onClick={() => {
            if (at >= last) setAt(0);
            setPlaying(true);
          }}
        >
          <Play className="w-4 h-4 fill-current" aria-hidden="true" />
          {at >= last ? "Play again" : "Play"}
        </button>
      </div>
    </div>
  );
}

function FlowBoard({ visual }: { visual: Of<"flow"> }) {
  return (
    <div className="flex flex-col items-center py-1">
      <ol className="flex flex-col items-stretch w-full max-w-[300px]">
        {visual.steps.map((s, i) => (
          <li key={s} className="flex flex-col items-center">
            {i > 0 && <ArrowDown className="w-5 h-5 my-1.5 text-chalk-dim" aria-hidden="true" />}
            <span className="w-full text-center px-4 py-2.5 rounded-[var(--radius-md)] border border-chalk-dim">
              {s}
            </span>
          </li>
        ))}
      </ol>
      {visual.loopBack && (
        <p className="mt-3 inline-flex items-center gap-2 text-chalk-yellow">
          <CornerLeftUp className="w-5 h-5" aria-hidden="true" />
          {visual.loopBack}
        </p>
      )}
    </div>
  );
}

function BoxesBoard({ visual }: { visual: Of<"boxes"> }) {
  return (
    <dl className="flex flex-wrap justify-center gap-4 py-2">
      {visual.boxes.map((b) => (
        <div key={b.name} className="min-w-[96px] text-center">
          <dt className="font-mono text-chalk-yellow mb-1">{b.name}</dt>
          <dd>
            <span className="block font-mono text-lg px-4 py-3 border-2 border-t-0 border-chalk rounded-b-lg">
              {b.value}
            </span>
            {b.note && <span className="block mt-1.5 text-chalk-dim">{b.note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CompareBoard({ visual }: { visual: Of<"compare"> }) {
  return (
    <div className="grid gap-5 xl:grid-cols-2 xl:gap-0 xl:divide-x divide-board-line">
      {[visual.left, visual.right].map((side, i) => (
        <div key={side.title} className={`min-w-0 ${i === 0 ? "xl:pr-4" : "xl:pl-4"}`}>
          <p className="text-chalk-yellow mb-2">{side.title}</p>
          <p className="font-mono text-[0.95rem] leading-relaxed whitespace-pre-wrap [overflow-wrap:anywhere]">
            {side.body}
          </p>
        </div>
      ))}
    </div>
  );
}

function BarsBoard({ visual }: { visual: Of<"bars"> }) {
  const max = Math.max(...visual.rows.map(([, n]) => n));
  return (
    <figure className="space-y-3">
      <figcaption className="text-chalk-yellow">{visual.caption}</figcaption>
      <ul className="space-y-2">
        {visual.rows.map(([label, n]) => (
          <li key={label} className="grid grid-cols-[5.5rem_1fr_3rem] items-center gap-2">
            <span>{label}</span>
            <span className="h-5">
              <span
                className="block h-full min-w-[2px] rounded-r bg-chalk"
                style={{ width: `${(n / max) * 100}%` }}
              />
            </span>
            <span className="tabular-nums text-right">{n}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
