export interface ExerciseTestCase {
  stdin: string;
  stdout: string;
  hidden: boolean;
}

export interface ExerciseTestResult {
  index: number;
  hidden: boolean;
  passed: boolean;
  stdin?: string;
  expected?: string;
  actual?: string;
  errorType?: string;
  friendlyMessage?: string;
  rawError?: string;
}

export type TurtleCommand =
  | { op: "reset" }
  | {
      op: "line";
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      color: string;
      width: number;
    }
  | {
      op: "turtle";
      x: number;
      y: number;
      angle: number;
      penDown: boolean;
      color: string;
    };

export interface ParsedPythonError {
  errorType: string;
  lineNumber: number | null;
  friendlyMessage: string;
  rawError: string;
}

export type WorkerInboundMessage =
  | {
      type: "init";
      interruptBuffer: SharedArrayBuffer;
      stdinBuffer: SharedArrayBuffer;
    }
  | {
      type: "run";
      runId: string;
      code: string;
    }
  | {
      type: "check";
      runId: string;
      code: string;
      tests: ExerciseTestCase[];
    }
  | {
      type: "stop";
      runId?: string;
    };

export type WorkerOutboundMessage =
  | { type: "ready"; pythonVersion: string }
  | { type: "stdout"; runId: string; text: string; truncated?: boolean }
  | { type: "input-request"; runId: string; prompt: string }
  | { type: "turtle"; runId: string; commands: TurtleCommand[] }
  | {
      type: "result";
      runId: string;
      mode: "run" | "check";
      stdout: string;
      truncated: boolean;
      stopped?: boolean;
      timedOut?: boolean;
      testResults?: ExerciseTestResult[];
      allPassed?: boolean;
    }
  | {
      type: "error";
      runId: string;
      errorType: string;
      lineNumber: number | null;
      rawError: string;
      stdout: string;
      truncated: boolean;
    };
