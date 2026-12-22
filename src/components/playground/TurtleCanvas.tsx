import React from "react";
import type { TurtleCommand } from "@/lib/playground/types";

interface TurtleCanvasProps {
  commands: TurtleCommand[];
}

const VIEW_SIZE = 280;
const HALF = VIEW_SIZE / 2;

function toSvgX(x: number) {
  return HALF + x;
}

function toSvgY(y: number) {
  return HALF - y;
}

export function TurtleCanvas({ commands }: TurtleCanvasProps) {
  const lines: Extract<TurtleCommand, { op: "line" }>[] = [];
  let turtlePos = { x: 0, y: 0, angle: 0, color: "#0d7a70" };

  for (const cmd of commands) {
    if (cmd.op === "reset") {
      lines.length = 0;
      turtlePos = { x: 0, y: 0, angle: 0, color: "#0d7a70" };
    } else if (cmd.op === "line") {
      lines.push(cmd);
    } else if (cmd.op === "turtle") {
      turtlePos = {
        x: cmd.x,
        y: cmd.y,
        angle: cmd.angle,
        color: cmd.color,
      };
    }
  }

  const tx = toSvgX(turtlePos.x);
  const ty = toSvgY(turtlePos.y);
  // SVG rotate is clockwise; Python turtle angle is counter-clockwise from East
  const svgRotation = -turtlePos.angle;

  return (
    <div className="rounded-[var(--radius-md)] bg-surface-alt border-[2.5px] border-outline p-3 flex items-center justify-center">
      <svg
        width="100%"
        height="240"
        viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
        role="img"
        aria-label={
          lines.length > 0
            ? `Turtle drawing canvas with ${lines.length} drawn lines`
            : "Empty turtle drawing canvas ready to draw"
        }
        data-testid="turtle-canvas"
        className="max-w-[280px] rounded-xl bg-surface border border-outline-subtle"
      >
        {/* Coordinate grid */}
        {[40, 90, 140, 190, 240].map((pos) => (
          <React.Fragment key={pos}>
            <line
              x1={pos}
              y1="0"
              x2={pos}
              y2={VIEW_SIZE}
              stroke="var(--border-subtle)"
              strokeWidth={pos === HALF ? "1.4" : "0.9"}
              strokeDasharray={pos === HALF ? undefined : "3 3"}
              opacity={pos === HALF ? "0.7" : "0.45"}
            />
            <line
              x1="0"
              y1={pos}
              x2={VIEW_SIZE}
              y2={pos}
              stroke="var(--border-subtle)"
              strokeWidth={pos === HALF ? "1.4" : "0.9"}
              strokeDasharray={pos === HALF ? undefined : "3 3"}
              opacity={pos === HALF ? "0.7" : "0.45"}
            />
          </React.Fragment>
        ))}

        {/* Drawn lines */}
        {lines.map((seg, idx) => (
          <line
            key={idx}
            x1={toSvgX(seg.x1)}
            y1={toSvgY(seg.y1)}
            x2={toSvgX(seg.x2)}
            y2={toSvgY(seg.y2)}
            stroke={seg.color}
            strokeWidth={seg.width}
            strokeLinecap="round"
            data-testid="turtle-line"
          />
        ))}

        {/* Turtle directional arrow */}
        <g transform={`translate(${tx}, ${ty}) rotate(${svgRotation})`}>
          <polygon
            points="10,0 -7,-7 -4,0 -7,7"
            fill="var(--accent-warm)"
            stroke="var(--border-chunky)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
}
