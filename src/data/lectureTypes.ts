/**
 * Lecture content: the teaching half of a lesson, shown before any exercise.
 * Prose supports `code` and **bold**. Every code visual with an `output` is
 * executed by tests/unit/lectures.test.ts, so what we print here is what Python prints.
 */
export type LectureVisual =
  | {
      kind: "code";
      code: string;
      /** One note per code line; use "" for lines that need no explanation. */
      notes?: string[];
      output?: string;
      stdin?: string[];
      /** Set when the program is meant to crash, e.g. "NameError". */
      error?: string;
    }
  | {
      kind: "robot";
      size: number;
      /** x, y, direction (0 East, 1 South, 2 West, 3 North) */
      start: [number, number, 0 | 1 | 2 | 3];
      /** F = forward, L = turn left, R = turn right */
      program: string;
      rocks?: string[];
      goal?: string;
    }
  | { kind: "flow"; steps: string[]; loopBack?: string }
  | { kind: "boxes"; boxes: { name: string; value: string; note?: string }[] }
  | {
      kind: "compare";
      left: { title: string; body: string };
      right: { title: string; body: string };
    }
  | { kind: "bars"; caption: string; rows: [string, number][] };

export interface LectureCheck {
  q: string;
  /** A program the question is about, shown as blocks in the early worlds. */
  code?: string;
  /** [answer text, feedback shown after choosing it] */
  options: [string, string][];
  /** Index of the right option. The page shuffles the display order. */
  answer: number;
}

export interface LectureScene {
  title: string;
  text: string[];
  visual?: LectureVisual;
  check?: LectureCheck;
}

export interface Lecture {
  /** The question this lecture answers. Used as the lesson's headline. */
  question: string;
  /** Why this topic sits at this exact point in the course. */
  whyNow: string;
  scenes: LectureScene[];
  /** A common wrong idea, and what is really true. */
  myth: { wrong: string; right: string };
  /** Where this shows up outside the course. */
  realLife: string;
  /** What to remember. */
  recap: string[];
}

export interface WorldIntro {
  /** Why this world comes at this point in the course. */
  whyHere: string;
  /** What the learner can do after it. */
  afterwards: string;
}
