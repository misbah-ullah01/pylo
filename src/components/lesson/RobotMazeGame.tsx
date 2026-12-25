"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Flag,
  Lightbulb,
  Mountain,
  Play,
  Repeat,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Direction, MazeConfig, RobotCmd } from "@/data/curriculum";

const DX = [1, 0, -1, 0]; // 0=East, 1=South, 2=West, 3=North
const DY = [0, 1, 0, -1];

export type RobotBlock =
  | { id: string; kind: "forward" }
  | { id: string; kind: "left" }
  | { id: string; kind: "right" }
  | { id: string; kind: "repeat"; times: number; body: ("forward" | "left" | "right")[] }
  | { id: string; kind: "if_rock"; action: "left" | "right" };

function uid() {
  return Math.random().toString(36).slice(2, 8);
}

function cmdToBlock(cmd: RobotCmd): RobotBlock {
  if (typeof cmd === "string") {
    return { id: uid(), kind: cmd };
  }
  if (cmd.kind === "repeat") {
    return { id: uid(), kind: "repeat", times: cmd.times, body: [...cmd.body] };
  }
  return { id: uid(), kind: "if_rock", action: cmd.action };
}

export function blocksToPython(blocks: RobotBlock[]): string {
  const lines: string[] = ["# Live Python mirror of your robot blocks"];
  for (const b of blocks) {
    if (b.kind === "forward") lines.push("robot.forward()");
    else if (b.kind === "left") lines.push("robot.turn_left()");
    else if (b.kind === "right") lines.push("robot.turn_right()");
    else if (b.kind === "repeat") {
      lines.push(`for step in range(${b.times}):`);
      if (b.body.length === 0) {
        lines.push("    pass");
      } else {
        for (const inner of b.body) {
          lines.push(
            inner === "forward"
              ? "    robot.forward()"
              : inner === "left"
                ? "    robot.turn_left()"
                : "    robot.turn_right()",
          );
        }
      }
    } else if (b.kind === "if_rock") {
      lines.push("if robot.rock_ahead():");
      lines.push(
        b.action === "left" ? "    robot.turn_left()" : "    robot.turn_right()",
      );
    }
  }
  return lines.join("\n");
}

function countTotalBlocks(blocks: RobotBlock[]): number {
  let n = 0;
  for (const b of blocks) {
    n += 1;
    if (b.kind === "repeat") n += b.body.length;
  }
  return n;
}

const DEFAULT_HOME_MAZE: MazeConfig = {
  title: "Get the robot to the flag",
  subtitle: "Add steps, then press Run. If it goes wrong, change one step and try again.",
  gridSize: 4,
  start: { x: 0, y: 2, dir: 0 },
  goal: { x: 2, y: 1 },
  rocks: ["2,2", "1,0"],
  starterCommands: [],
  maxSteps: 10,
  allowRepeat: true,
  allowIf: false,
  hint: "Try moving forward 1 square, turning left to face North, moving forward 1 square, turning right, and stepping onto the flag!",
};

interface RobotMazeGameProps {
  config?: MazeConfig;
  predictMode?: boolean;
  onPredictSelect?: (coord: string) => void;
  predictedSquare?: string | null;
  onSolved?: (info: { blocksUsed: number; usedRepeat: boolean; usedIf: boolean }) => void;
  onPythonMirrorChange?: (py: string) => void;
}

export function RobotMazeGame({
  config = DEFAULT_HOME_MAZE,
  predictMode = false,
  onPredictSelect,
  predictedSquare = null,
  onSolved,
  onPythonMirrorChange,
}: RobotMazeGameProps) {
  const [blocks, setBlocks] = useState<RobotBlock[]>(() =>
    config.starterCommands.map(cmdToBlock),
  );
  // Insert-in-place cursor index (B5): null means append at end, number means insert right at that slot!
  const [insertIndex, setInsertIndex] = useState<number | null>(null);
  const [editingRepeatId, setEditingRepeatId] = useState<string | null>(null);

  const [pos, setPos] = useState({
    x: config.start.x,
    y: config.start.y,
    dir: config.start.dir as Direction,
  });
  const [bumpedCell, setBumpedCell] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [activeBlockIdx, setActiveBlockIdx] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "won" | "bumped" | "missed">("idle");
  const [message, setMessage] = useState(
    predictMode
      ? "Tap the square on the grid where you predict Robo-Pip will stop!"
      : "Build your steps below (tap any slot to insert in place), then press Run Robot!",
  );
  const [showHint, setShowHint] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const rockSet = useMemo(() => new Set(config.rocks), [config.rocks]);

  const clearTimers = () => {
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    setBlocks(config.starterCommands.map(cmdToBlock));
    setInsertIndex(null);
    setEditingRepeatId(null);
    setPos({ x: config.start.x, y: config.start.y, dir: config.start.dir });
    setBumpedCell(null);
    setRunning(false);
    setActiveBlockIdx(null);
    setStatus("idle");
    setShowHint(false);
    setMessage(
      predictMode
        ? "Tap the square on the grid where you predict Robo-Pip will stop!"
        : "Build your steps below (tap any slot to insert in place), then press Run Robot!",
    );
    return clearTimers;
  }, [config, predictMode]);

  const pythonMirror = useMemo(() => blocksToPython(blocks), [blocks]);

  useEffect(() => {
    onPythonMirrorChange?.(pythonMirror);
  }, [pythonMirror, onPythonMirrorChange]);

  const totalBlocks = countTotalBlocks(blocks);

  const insertBlock = (block: RobotBlock) => {
    if (running || predictMode) return;
    if (totalBlocks >= config.maxSteps) return;

    // If a Repeat container is currently selected for editing and block is a basic move, add inside it!
    if (
      editingRepeatId &&
      (block.kind === "forward" || block.kind === "left" || block.kind === "right")
    ) {
      setBlocks((prev) =>
        prev.map((b) =>
          b.id === editingRepeatId && b.kind === "repeat"
            ? { ...b, body: [...b.body, block.kind] }
            : b,
        ),
      );
      return;
    }

    setBlocks((prev) => {
      if (insertIndex !== null && insertIndex >= 0 && insertIndex <= prev.length) {
        const next = [...prev];
        next.splice(insertIndex, 0, block);
        return next;
      }
      return [...prev, block];
    });
    if (insertIndex !== null) {
      setInsertIndex(insertIndex + 1);
    }
    if (block.kind === "repeat") {
      setEditingRepeatId(block.id);
    }
  };

  const removeBlock = (idx: number) => {
    if (running || predictMode) return;
    setBlocks((prev) => {
      const removed = prev[idx];
      if (removed && removed.id === editingRepeatId) {
        setEditingRepeatId(null);
      }
      return prev.filter((_, i) => i !== idx);
    });
    // Keep insert cursor right where the removed step was (fixes B5!)
    setInsertIndex(idx);
  };

  const moveBlock = (idx: number, delta: -1 | 1) => {
    if (running || predictMode) return;
    setBlocks((prev) => {
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const resetRobot = () => {
    clearTimers();
    setPos({ x: config.start.x, y: config.start.y, dir: config.start.dir });
    setBumpedCell(null);
    setRunning(false);
    setActiveBlockIdx(null);
    setStatus("idle");
  };

  const runProgram = () => {
    if (blocks.length === 0) {
      setMessage("Add at least one block first, then press Run Robot!");
      return;
    }
    resetRobot();
    setRunning(true);
    setMessage("Robo-Pip is running your instructions step by step...");

    // Flatten execution trace with source block index for step highlighting
    let cx = config.start.x;
    let cy = config.start.y;
    let cdir: Direction = config.start.dir;

    type TraceFrame = {
      x: number;
      y: number;
      dir: Direction;
      blockIdx: number;
      bumped?: string;
      bumpedMsg?: string;
    };
    const frames: TraceFrame[] = [];
    let crashed = false;

    const executePrimitive = (
      kind: "forward" | "left" | "right",
      blockIdx: number,
    ) => {
      if (crashed) return;
      if (kind === "left") {
        cdir = (((cdir + 3) % 4) as Direction);
        frames.push({ x: cx, y: cy, dir: cdir, blockIdx });
      } else if (kind === "right") {
        cdir = (((cdir + 1) % 4) as Direction);
        frames.push({ x: cx, y: cy, dir: cdir, blockIdx });
      } else {
        const nx = cx + DX[cdir];
        const ny = cy + DY[cdir];
        if (nx < 0 || ny < 0 || nx >= config.gridSize || ny >= config.gridSize) {
          crashed = true;
          frames.push({
            x: cx,
            y: cy,
            dir: cdir,
            blockIdx,
            bumped: `${nx},${ny}`,
            bumpedMsg: "Bonk! Robo-Pip hit the edge of the board. Try turning first!",
          });
          return;
        }
        if (rockSet.has(`${nx},${ny}`)) {
          crashed = true;
          frames.push({
            x: cx,
            y: cy,
            dir: cdir,
            blockIdx,
            bumped: `${nx},${ny}`,
            bumpedMsg: "Bonk! Robo-Pip bumped into a rock! Fix or replace that step in place.",
          });
          return;
        }
        cx = nx;
        cy = ny;
        frames.push({ x: cx, y: cy, dir: cdir, blockIdx });
      }
    };

    blocks.forEach((block, idx) => {
      if (crashed) return;
      if (block.kind === "forward" || block.kind === "left" || block.kind === "right") {
        executePrimitive(block.kind, idx);
      } else if (block.kind === "repeat") {
        for (let r = 0; r < block.times; r++) {
          for (const inner of block.body) {
            executePrimitive(inner, idx);
            if (crashed) break;
          }
          if (crashed) break;
        }
      } else if (block.kind === "if_rock") {
        const nx = cx + DX[cdir];
        const ny = cy + DY[cdir];
        const blockedAhead =
          nx < 0 ||
          ny < 0 ||
          nx >= config.gridSize ||
          ny >= config.gridSize ||
          rockSet.has(`${nx},${ny}`);
        if (blockedAhead) {
          executePrimitive(block.action, idx);
        } else {
          frames.push({ x: cx, y: cy, dir: cdir, blockIdx: idx });
        }
      }
    });

    const stepMs = 340;
    frames.forEach((f, i) => {
      const t = setTimeout(() => {
        setPos({ x: f.x, y: f.y, dir: f.dir });
        setActiveBlockIdx(f.blockIdx);
        if (f.bumped) {
          setBumpedCell(f.bumped);
          setStatus("bumped");
          setMessage(f.bumpedMsg || "Bonk! Robo-Pip hit an obstacle.");
          setRunning(false);
        }
      }, (i + 1) * stepMs);
      timersRef.current.push(t);
    });

    const finishTimer = setTimeout(() => {
      setRunning(false);
      setActiveBlockIdx(null);
      if (crashed) return;

      const reachedGoal = cx === config.goal.x && cy === config.goal.y;
      const usedRepeat = blocks.some((b) => b.kind === "repeat" && b.body.length > 0);
      const usedIf = blocks.some((b) => b.kind === "if_rock");

      if (reachedGoal) {
        if (config.requireRepeat && !usedRepeat) {
          setStatus("missed");
          setMessage(
            "You reached the flag, but try packing your steps with a Repeat block!",
          );
          return;
        }
        if (config.requireIf && !usedIf) {
          setStatus("missed");
          setMessage(
            "You reached the flag, but try using an If Rock Ahead block!",
          );
          return;
        }
        if (config.maxBlocksToPass && totalBlocks > config.maxBlocksToPass) {
          setStatus("missed");
          setMessage(
            `You reached the flag in ${totalBlocks} blocks — shrink it to ${config.maxBlocksToPass} blocks or fewer using Repeat!`,
          );
          return;
        }
        setStatus("won");
        setMessage("Awesome! Robo-Pip reached the flag cleanly!");
        onSolved?.({ blocksUsed: totalBlocks, usedRepeat, usedIf });
      } else {
        setStatus("missed");
        setMessage(
          `Robo-Pip stopped at (${cx}, ${cy}) instead of the flag. Adjust your steps and run again!`,
        );
      }
    }, (frames.length + 1) * stepMs + 80);
    timersRef.current.push(finishTimer);
  };

  const rotationDeg = pos.dir * 90;

  return (
    <div className="rounded-2xl bg-surface border border-outline-subtle p-4 sm:p-6 space-y-5 @container">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-display font-extrabold text-ink">
            {config.title}
          </h3>
          <p className="text-base font-semibold text-ink-muted">
            {config.subtitle}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {config.maxBlocksToPass && (
            <span className="text-sm font-extrabold px-2.5 py-1 rounded-full bg-gold-bg text-gold-text border border-outline">
              Goal: ≤ {config.maxBlocksToPass} blocks
            </span>
          )}
          <span className="text-sm font-extrabold px-2.5 py-1 rounded-full bg-surface-alt border border-outline-subtle">
            {totalBlocks}/{config.maxSteps} blocks
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 @2xl:grid-cols-12 gap-5 items-start">
        {/* Interactive Grid Board */}
        <div className="@2xl:col-span-5 flex flex-col items-center gap-3">
          <div
            role="group"
            aria-label="Robot village grid"
            className="grid gap-1.5 p-2.5 rounded-2xl bg-surface-alt border border-outline"
            style={{
              gridTemplateColumns: `repeat(${config.gridSize}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: config.gridSize * config.gridSize }).map(
              (_, index) => {
                const x = index % config.gridSize;
                const y = Math.floor(index / config.gridSize);
                const key = `${x},${y}`;
                const isRobot = pos.x === x && pos.y === y;
                const isGoal = config.goal.x === x && config.goal.y === y;
                const isRock = rockSet.has(key);
                const isBumped = bumpedCell === key;
                const isPredicted = predictedSquare === key;

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={!predictMode}
                    onClick={() => predictMode && onPredictSelect?.(key)}
                    aria-label={`Square (${x}, ${y})${isGoal ? " Flag" : ""}${isRock ? " Rock" : ""}${isRobot ? " Robot" : ""}`}
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl border-2 flex items-center justify-center relative transition-all duration-200 ${
                      predictMode ? "cursor-pointer hover:border-primary" : "cursor-default"
                    } ${
                      isBumped
                        ? "bg-danger-soft border-danger animate-wiggle"
                        : isRobot
                          ? "bg-primary text-primary-fg border-outline shadow-sm"
                          : isGoal
                            ? "bg-gold-bg border-outline"
                            : isRock
                              ? "bg-surface border-outline-subtle"
                              : "bg-surface border-outline-subtle"
                    } ${isPredicted ? "ring-4 ring-violet/80" : ""}`}
                  >
                    {isPredicted && (
                      <span
                        title="Your prediction"
                        className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-violet text-white text-sm font-black flex items-center justify-center"
                      >
                        ?
                      </span>
                    )}
                    {isRobot ? (
                      <svg
                        viewBox="0 0 24 24"
                        width="24"
                        height="24"
                        aria-label="Robo-Pip"
                        className="transition-transform duration-200"
                        style={{ transform: `rotate(${rotationDeg}deg)` }}
                      >
                        <path
                          d="M4 5.5L20.5 12L4 18.5L7.8 12L4 5.5Z"
                          fill="currentColor"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    ) : isGoal ? (
                      <Flag className="w-5 h-5 text-gold-text" aria-label="Goal flag" />
                    ) : isRock ? (
                      <Mountain
                        className={`w-5 h-5 ${isBumped ? "text-danger" : "text-ink-muted"}`}
                        aria-label="Rock obstacle"
                      />
                    ) : null}
                  </button>
                );
              },
            )}
          </div>

          <div
            role="status"
            aria-live="polite"
            className={`w-full text-center text-base font-extrabold px-3 py-2 rounded-xl border-2 ${
              status === "won"
                ? "bg-success-bg border-success text-ink"
                : status === "bumped"
                  ? "bg-danger-soft border-danger text-ink"
                  : "bg-surface-alt border-outline-subtle text-ink"
            }`}
          >
            {message}
          </div>
        </div>

        {/* Block Palette & In-Place Editable Program */}
        <div className="@2xl:col-span-7 space-y-3.5">
          {!predictMode && (
            <div>
              <p className="text-sm font-extrabold text-ink-muted mb-2">
                1. Tap Blocks to Add{" "}
                {editingRepeatId
                  ? "(adding INSIDE Repeat block — click Done when finished)"
                  : insertIndex !== null
                    ? `(inserting at Step ${insertIndex + 1})`
                    : ""}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="primary"
                  size="md"
                  disabled={running || totalBlocks >= config.maxSteps}
                  onClick={() => insertBlock({ id: uid(), kind: "forward" })}
                >
                  <ArrowUp className="w-4 h-4" />
                  Forward
                </Button>
                <Button
                  variant="warm"
                  size="md"
                  disabled={running || totalBlocks >= config.maxSteps}
                  onClick={() => insertBlock({ id: uid(), kind: "left" })}
                >
                  <RotateCcw className="w-4 h-4" />
                  Turn Left
                </Button>
                <Button
                  variant="warm"
                  size="md"
                  disabled={running || totalBlocks >= config.maxSteps}
                  onClick={() => insertBlock({ id: uid(), kind: "right" })}
                >
                  <RotateCw className="w-4 h-4" />
                  Turn Right
                </Button>
                {config.allowRepeat && (
                  <Button
                    variant="success"
                    size="md"
                    disabled={running || totalBlocks >= config.maxSteps}
                    onClick={() =>
                      insertBlock({
                        id: uid(),
                        kind: "repeat",
                        times: 3,
                        body: ["forward"],
                      })
                    }
                  >
                    <Repeat className="w-4 h-4" />
                    Repeat Block
                  </Button>
                )}
                {config.allowIf && (
                  <Button
                    variant="secondary"
                    size="md"
                    disabled={running || totalBlocks >= config.maxSteps}
                    onClick={() =>
                      insertBlock({
                        id: uid(),
                        kind: "if_rock",
                        action: "right",
                      })
                    }
                  >
                    <ShieldAlert className="w-4 h-4" />
                    If Rock → Turn
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Program Sequence with In-Place Insert, Reorder & Delete (Fixes B5!) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-sm font-extrabold text-ink-muted">
                {predictMode ? "Program to Predict" : "2. Your Program (reorder, edit, or insert in place)"}
              </p>
              {!predictMode && insertIndex !== null && (
                <button
                  type="button"
                  onClick={() => setInsertIndex(null)}
                  className="text-sm font-bold text-primary underline cursor-pointer min-h-[44px]"
                >
                  Insert at end instead
                </button>
              )}
            </div>

            <div className="min-h-[76px] p-3 rounded-xl bg-surface-alt border-2 border-outline-subtle space-y-2">
              {blocks.length === 0 ? (
                <p className="text-sm font-bold text-ink-muted">
                  No steps yet — tap Forward, Turn, or Repeat above!
                </p>
              ) : (
                blocks.map((block, idx) => {
                  const isRunningThis = activeBlockIdx === idx;
                  const isEditingThis = editingRepeatId === block.id;
                  return (
                    <div key={block.id} className="space-y-1">
                      {!predictMode && insertIndex === idx && (
                        <div className="text-sm font-extrabold text-primary px-2 py-0.5 rounded bg-primary/10 border border-dashed border-primary">
                          ↓ Next block will insert right here (Step {idx + 1})
                        </div>
                      )}
                      <div
                        className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl border-2 text-sm font-extrabold transition-all ${
                          isRunningThis
                            ? "ring-2 ring-gold scale-[1.01] border-gold bg-gold-bg/40"
                            : block.kind === "repeat"
                              ? "bg-success-bg/70 border-success text-ink"
                              : block.kind === "if_rock"
                                ? "bg-info-bg/70 border-primary text-ink"
                                : "bg-surface border-outline-subtle text-ink"
                        }`}
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-surface-alt border border-outline-subtle text-sm">
                            {idx + 1}
                          </span>
                          {block.kind === "forward" && <span>Step Forward</span>}
                          {block.kind === "left" && <span>Turn Left</span>}
                          {block.kind === "right" && <span>Turn Right</span>}
                          {block.kind === "repeat" && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Repeat className="w-3.5 h-3.5 text-success" />
                              <span>Repeat</span>
                              {!predictMode ? (
                                <select
                                  aria-label="Repeat count"
                                  value={block.times}
                                  onChange={(e) => {
                                    const n = Number(e.target.value);
                                    setBlocks((prev) =>
                                      prev.map((b) =>
                                        b.id === block.id && b.kind === "repeat"
                                          ? { ...b, times: n }
                                          : b,
                                      ),
                                    );
                                  }}
                                  className="px-1.5 py-0.5 rounded bg-surface border border-outline font-extrabold"
                                >
                                  {[2, 3, 4, 5, 6].map((n) => (
                                    <option key={n} value={n}>
                                      {n}×
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <span>{block.times}×</span>
                              )}
                              <span>:</span>
                              <div className="flex flex-wrap gap-1">
                                {block.body.map((inner, bIdx) => (
                                  <button
                                    key={`${block.id}-${bIdx}`}
                                    type="button"
                                    disabled={predictMode}
                                    onClick={() =>
                                      setBlocks((prev) =>
                                        prev.map((b) =>
                                          b.id === block.id && b.kind === "repeat"
                                            ? {
                                                ...b,
                                                body: b.body.filter((_, j) => j !== bIdx),
                                              }
                                            : b,
                                        ),
                                      )
                                    }
                                    className="min-h-[44px] px-3 rounded-md bg-surface border border-outline text-sm font-bold cursor-pointer hover:bg-danger-soft"
                                    title={predictMode ? undefined : "Tap to remove from loop"}
                                  >
                                    {inner === "forward"
                                      ? "Forward"
                                      : inner === "left"
                                        ? "Left"
                                        : "Right"}
                                  </button>
                                ))}
                              </div>
                              {!predictMode && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setEditingRepeatId(isEditingThis ? null : block.id)
                                  }
                                  className={`px-2 py-0.5 rounded-md text-sm font-extrabold border cursor-pointer ${
                                    isEditingThis
                                      ? "bg-primary text-primary-fg border-outline"
                                      : "bg-surface text-primary border-primary"
                                  }`}
                                >
                                  {isEditingThis ? "Done" : "+ Add Inside"}
                                </button>
                              )}
                            </div>
                          )}
                          {block.kind === "if_rock" && (
                            <div className="flex items-center gap-1.5">
                              <ShieldAlert className="w-3.5 h-3.5 text-primary" />
                              <span>If Rock Ahead →</span>
                              {!predictMode ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setBlocks((prev) =>
                                      prev.map((b) =>
                                        b.id === block.id && b.kind === "if_rock"
                                          ? {
                                              ...b,
                                              action: b.action === "right" ? "left" : "right",
                                            }
                                          : b,
                                      ),
                                    )
                                  }
                                  className="px-2 py-0.5 rounded bg-surface border border-outline cursor-pointer"
                                >
                                  Turn {block.action === "right" ? "Right" : "Left"}
                                </button>
                              ) : (
                                <span>Turn {block.action === "right" ? "Right" : "Left"}</span>
                              )}
                            </div>
                          )}
                        </div>

                        {!predictMode && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveBlock(idx, -1)}
                              disabled={idx === 0 || running}
                              aria-label="Move step earlier"
                              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded bg-surface-alt border border-outline-subtle disabled:opacity-40 cursor-pointer"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveBlock(idx, 1)}
                              disabled={idx === blocks.length - 1 || running}
                              aria-label="Move step later"
                              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded bg-surface-alt border border-outline-subtle disabled:opacity-40 cursor-pointer"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeBlock(idx)}
                              disabled={running}
                              aria-label="Remove step"
                              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded bg-danger-soft text-danger border border-danger/40 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!predictMode && (
              <>
                <Button variant="success" onClick={runProgram} disabled={running}>
                  <Play className="w-4 h-4 fill-current" />
                  Run Robot
                </Button>
                <Button variant="secondary" onClick={resetRobot}>
                  Reset Board
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setShowHint((h) => !h)}
                >
                  <Lightbulb className="w-4 h-4" />
                  Need a Hint?
                </Button>
                <Button
                  variant="ghost"
                  disabled={running}
                  onClick={() => {
                    resetRobot();
                    setBlocks([]);
                    setInsertIndex(null);
                    setEditingRepeatId(null);
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                  Clear
                </Button>
              </>
            )}
          </div>

          {showHint && (
            <div className="p-3 rounded-xl bg-info-bg border border-primary/40 text-base font-bold text-ink flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>{config.hint}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
