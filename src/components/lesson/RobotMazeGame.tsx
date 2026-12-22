"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, Flag, Play, RotateCcw, RotateCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

type RobotCmd = "forward" | "right" | "left";
type Direction = 0 | 1 | 2 | 3; // 0=East, 1=South, 2=West, 3=North

const GRID_SIZE = 4;
const START = { x: 0, y: 2, dir: 0 as Direction };
const GOAL = { x: 2, y: 1 };
const ROCKS = new Set(["2,2", "1,0"]);

const DIR_DELTAS: Record<Direction, { dx: number; dy: number }> = {
  0: { dx: 1, dy: 0 },
  1: { dx: 0, dy: 1 },
  2: { dx: -1, dy: 0 },
  3: { dx: 0, dy: -1 },
};

const DIR_ROTATION: Record<Direction, number> = {
  0: 0,
  1: 90,
  2: 180,
  3: 270,
};

interface RobotMazeGameProps {
  onSolved?: () => void;
}

export function RobotMazeGame({ onSolved }: RobotMazeGameProps) {
  const [commands, setCommands] = useState<RobotCmd[]>([
    "forward",
    "left",
    "forward",
    "right",
    "forward",
  ]);
  const [robot, setRobot] = useState(START);
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "running" | "won" | "bumped">(
    "idle",
  );
  const [feedback, setFeedback] = useState(
    "Tap the blocks to guide Pip's robot to the flag — avoid the rocks!",
  );
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const resetRobot = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRobot(START);
    setActiveStep(null);
    setStatus("idle");
    setFeedback("Ready! Press Run Robot to test your steps.");
  };

  const addCmd = (cmd: RobotCmd) => {
    if (status === "running" || commands.length >= 10) return;
    setCommands((prev) => [...prev, cmd]);
    setStatus("idle");
  };

  const removeCmd = (idx: number) => {
    if (status === "running") return;
    setCommands((prev) => prev.filter((_, i) => i !== idx));
    setStatus("idle");
  };

  const runSequence = () => {
    if (commands.length === 0) {
      setFeedback("Add at least one movement block first!");
      return;
    }
    if (timerRef.current) clearTimeout(timerRef.current);

    let curr = { ...START };
    setRobot(curr);
    setStatus("running");
    setFeedback("Running your instructions one step at a time…");

    const stepAt = (idx: number) => {
      if (idx >= commands.length) {
        setActiveStep(null);
        if (curr.x === GOAL.x && curr.y === GOAL.y) {
          setStatus("won");
          setFeedback(
            "Awesome! Your robot followed every instruction in order and reached the flag!",
          );
          onSolved?.();
        } else {
          setStatus("bumped");
          setFeedback(
            "Almost there! The robot stopped before reaching the flag. Try adding or changing a step!",
          );
        }
        return;
      }

      setActiveStep(idx);
      const cmd = commands[idx];
      if (cmd === "right") {
        curr = { ...curr, dir: ((curr.dir + 1) % 4) as Direction };
      } else if (cmd === "left") {
        curr = { ...curr, dir: ((curr.dir + 3) % 4) as Direction };
      } else {
        const { dx, dy } = DIR_DELTAS[curr.dir];
        const nx = curr.x + dx;
        const ny = curr.y + dy;
        if (
          nx < 0 ||
          nx >= GRID_SIZE ||
          ny < 0 ||
          ny >= GRID_SIZE ||
          ROCKS.has(`${nx},${ny}`)
        ) {
          setStatus("bumped");
          setFeedback(
            `Bonk! Step ${idx + 1} bumped into a rock or edge. That's a bug — try fixing step ${idx + 1}!`,
          );
          return;
        }
        curr = { ...curr, x: nx, y: ny };
      }

      setRobot({ ...curr });

      if (curr.x === GOAL.x && curr.y === GOAL.y) {
        timerRef.current = setTimeout(() => {
          setActiveStep(null);
          setStatus("won");
          setFeedback(
            "Awesome! Your robot followed every instruction in order and reached the flag!",
          );
          onSolved?.();
        }, 320);
        return;
      }

      timerRef.current = setTimeout(() => stepAt(idx + 1), 380);
    };

    timerRef.current = setTimeout(() => stepAt(0), 220);
  };

  return (
    <Card className="space-y-4" data-testid="robot-maze-game">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-display font-extrabold">
            Interactive Game: Guide Pip&apos;s Robot!
          </h2>
          <p className="text-sm font-semibold text-ink-muted">
            Learn <strong>Sequence</strong> (order of instructions) before writing
            any code.
          </p>
        </div>
        <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-surface-alt border-2 border-outline">
          {commands.length}/10 steps
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* 4x4 Village Grid */}
        <div className="md:col-span-5 flex flex-col items-center gap-3">
          <div
            role="grid"
            aria-label="4 by 4 robot village grid"
            className="grid grid-cols-4 gap-2 p-3 rounded-[var(--radius-md)] bg-surface-alt border-[2.5px] border-outline w-full max-w-[260px]"
          >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
              const x = i % GRID_SIZE;
              const y = Math.floor(i / GRID_SIZE);
              const isRobot = robot.x === x && robot.y === y;
              const isGoal = GOAL.x === x && GOAL.y === y;
              const isRock = ROCKS.has(`${x},${y}`);

              return (
                <div
                  key={`${x}-${y}`}
                  role="gridcell"
                  className={`aspect-square rounded-xl border-2 flex items-center justify-center font-display font-extrabold text-lg transition-all duration-200 ${
                    isRobot
                      ? "bg-primary text-primary-fg border-outline scale-105 shadow-[var(--shadow-chunky-sm)]"
                      : isGoal
                        ? "bg-gold-bg text-gold-text border-outline"
                        : isRock
                          ? "bg-surface border-outline-subtle opacity-80"
                          : "bg-surface border-outline-subtle"
                  }`}
                >
                  {isRobot ? (
                    <span
                      aria-label="Robot"
                      style={{
                        transform: `rotate(${DIR_ROTATION[robot.dir]}deg)`,
                      }}
                      className="inline-block transition-transform duration-200"
                    >
                      ➤
                    </span>
                  ) : isGoal ? (
                    <Flag className="w-5 h-5" aria-label="Goal flag" />
                  ) : isRock ? (
                    <span aria-label="Rock obstacle">🪨</span>
                  ) : null}
                </div>
              );
            })}
          </div>

          <p
            role="status"
            data-testid="robot-maze-status"
            className={`w-full text-center text-xs sm:text-sm font-extrabold p-2.5 rounded-[var(--radius-sm)] border-2 ${
              status === "won"
                ? "bg-success-bg border-success text-ink"
                : status === "bumped"
                  ? "bg-danger-bg border-danger text-ink"
                  : "bg-surface-alt border-outline-subtle text-ink"
            }`}
          >
            {feedback}
          </p>
        </div>

        {/* Controls & Sequence Builder */}
        <div className="md:col-span-7 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              1. Tap blocks to add steps
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="primary"
                onClick={() => addCmd("forward")}
                disabled={status === "running" || commands.length >= 10}
              >
                <ArrowUp className="w-4 h-4" aria-hidden="true" />
                Step Forward
              </Button>
              <Button
                variant="warm"
                onClick={() => addCmd("left")}
                disabled={status === "running" || commands.length >= 10}
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Turn Left
              </Button>
              <Button
                variant="warm"
                onClick={() => addCmd("right")}
                disabled={status === "running" || commands.length >= 10}
              >
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                Turn Right
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-ink-muted">
              2. Your Program (tap a step to remove it)
            </p>
            <div className="min-h-[76px] p-3 rounded-[var(--radius-md)] bg-surface-alt border-2 border-outline flex flex-wrap gap-2 items-start">
              {commands.length === 0 ? (
                <span className="text-xs font-bold text-ink-muted">
                  No steps yet — tap a button above!
                </span>
              ) : (
                commands.map((cmd, idx) => (
                  <button
                    key={`${cmd}-${idx}`}
                    type="button"
                    onClick={() => removeCmd(idx)}
                    aria-label={`Remove step ${idx + 1}: ${cmd}`}
                    className={`inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-xl font-display font-extrabold text-xs border-2 border-outline cursor-pointer transition-transform ${
                      activeStep === idx
                        ? "bg-gold text-ink scale-105"
                        : cmd === "forward"
                          ? "bg-primary text-primary-fg"
                          : "bg-warm text-warm-fg"
                    }`}
                  >
                    <span>
                      {idx + 1}.{" "}
                      {cmd === "forward"
                        ? "Forward"
                        : cmd === "left"
                          ? "Turn Left"
                          : "Turn Right"}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="success"
              onClick={runSequence}
              disabled={status === "running"}
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              Run Robot
            </Button>
            <Button variant="secondary" onClick={resetRobot}>
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reset Robot
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                resetRobot();
                setCommands([]);
              }}
              disabled={status === "running"}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              Clear Steps
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
