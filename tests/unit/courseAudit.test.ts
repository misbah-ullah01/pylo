import { describe, expect, it } from "vitest";
import { ALL_LESSONS, type MazeConfig } from "@/data/curriculum";
import type { ExerciseTestCase, MethodCheckRules } from "@/lib/playground/types";
import { solutionsFor } from "./modelSolutions";
import { python, runGrader, runPython, type GradeResult } from "./pythonBatch";

const DX = [1, 0, -1, 0];
const DY = [0, 1, 0, -1];

/** Fewest blocks that solve a board under its own rules, or Infinity. */
function fewestBlocks(m: MazeConfig): number {
  const rocks = new Set(m.rocks);
  type S = [x: number, y: number, d: number];
  const blocked = (x: number, y: number) =>
    x < 0 || y < 0 || x >= m.gridSize || y >= m.gridSize || rocks.has(`${x},${y}`);
  const act = (s: S | null, c: string): S | null => {
    if (!s) return null;
    const [x, y, d] = s;
    if (c === "R") return [x, y, (d + 1) % 4];
    if (c === "L") return [x, y, (d + 3) % 4];
    return blocked(x + DX[d], y + DY[d]) ? null : [x + DX[d], y + DY[d], d];
  };
  const bodies = ["F", "L", "R"];
  for (let i = 0; bodies[i] && bodies[i].length < 4; i++) {
    for (const c of "FLR") bodies.push(bodies[i] + c);
  }
  // Search by cost. Each state also remembers whether Repeat and If were used.
  const start = [m.start.x, m.start.y, m.start.dir, 0, 0];
  const levels: number[][][] = [[start]];
  const seen = new Set<string>();
  for (let cost = 0; cost <= m.maxSteps; cost++) {
    for (const [x, y, d, rep, iff] of levels[cost] ?? []) {
      const key = [x, y, d, rep, iff].join();
      if (seen.has(key)) continue;
      seen.add(key);
      if (x === m.goal.x && y === m.goal.y && (!m.requireRepeat || rep) && (!m.requireIf || iff)) {
        return cost;
      }
      const push = (s: S | null, extra: number, r = rep, f = iff) => {
        if (s) (levels[cost + extra] ??= []).push([...s, r, f]);
      };
      const here: S = [x, y, d];
      for (const c of "FLR") push(act(here, c), 1);
      if (m.allowIf) {
        const ahead = blocked(x + DX[d], y + DY[d]);
        for (const c of "LR") push(ahead ? act(here, c) : here, 1, rep, 1);
      }
      if (m.allowRepeat) {
        for (const body of bodies) {
          for (let times = 2; times <= 6; times++) {
            push([...body.repeat(times)].reduce(act, here as S | null), 1 + body.length, 1);
          }
        }
      }
    }
  }
  return Infinity;
}

/** What a learner types while following a step-through that uses input(). */
const TYPED: Record<string, string> = {
  "w05-l03": "Sana", "w05-l04": "20,3", "w05-boss": "150,2,500", "w06-l02": "48", "w06-l03": "85",
  "w06-l04": "12,no", "w06-boss": "Islamabad", "w07-boss": "1,4,0,6,2,1", "w08-boss": "Python,Math,Art",
  "w10-l03": "5", "w10-boss": "10",
};

/** The verdict the worker gives: output, required features, then the drawing. */
function verdict(tests: ExerciseTestCase[], rules: MethodCheckRules | undefined, g: GradeResult) {
  const bad = g.runs.findIndex((r, i) => !r.ok || r.stdout !== tests[i].stdout);
  if (bad >= 0) return g.runs[bad].errorType ?? `printed ${JSON.stringify(g.runs[bad].stdout)}`;
  const missing = rules?.mustUseAst?.filter((f) => !g.features.includes(f)) ?? [];
  if (missing.length) return `rule rejects it: ${missing}`;
  const t = rules?.turtleCheck;
  if (t) {
    const lengths = g.runs[0].turtle.flatMap((c) => (c.op === "line" ? [Math.hypot(c.x2 - c.x1, c.y2 - c.y1)] : []));
    if (lengths.length < (t.minSegments ?? 1)) return `draws only ${lengths.length} lines`;
    if (lengths.length > (t.maxSegments ?? Infinity)) return `draws ${lengths.length} lines`;
    if (t.expectedLength && lengths.some((n) => Math.abs(n - t.expectedLength!) > (t.tolerance ?? 2))) {
      return `line lengths ${lengths}`;
    }
  }
  return "pass";
}

describe("course exercises", () => {
  it("links every lesson to the next one in order", () => {
    ALL_LESSONS.forEach((l, i) => expect(l.nextLessonId, l.id).toBe(ALL_LESSONS[i + 1]?.id));
  });

  it("has valid answers, and a visible frame line for every step", () => {
    for (const l of ALL_LESSONS) {
      for (const q of [l.predict, ...l.investigateQuestions, ...l.reviewQuestions]) {
        expect(q.options[q.correctIndex], `${l.id}: ${q.prompt}`).toBeDefined();
      }
      expect(l.botCheck.reasons[l.botCheck.correctReasonIndex], l.id).toBeDefined();
      for (const f of l.stepThrough.frames) {
        expect(l.stepThrough.codeLines[f.line - 1], `${l.id} line ${f.line}`).toBeDefined();
      }
    }
  });

  it("has a solution within the block limit on every robot board", () => {
    const broken = ALL_LESSONS.flatMap(({ id, maze }) => {
      if (!maze) return [];
      const best = fewestBlocks(maze);
      const limit = Math.min(maze.maxSteps, maze.maxBlocksToPass ?? Infinity);
      return best <= limit ? [] : [`${id}: needs ${best} blocks, limit is ${limit}`];
    });
    expect(broken).toEqual([]);
  });

  it.skipIf(!python)("runs every example, step-through and bot fix", () => {
    const stdinFor = (id: string) => (TYPED[id] ?? "").replaceAll(",", "\n") + "\n";
    const steps = runPython(
      ALL_LESSONS.map((l) => ({ code: l.stepThrough.codeLines.join("\n"), stdin: stdinFor(l.id) })),
    );
    const fixes = runPython(
      ALL_LESSONS.map((l) => ({ code: l.botCheck.fixedCode ?? "", stdin: "5\n".repeat(9) })),
    );
    const problems = ALL_LESSONS.flatMap((l, i) => {
      const out: string[] = [];
      if (fixes[i].error) out.push(`${l.id} bot fix: ${fixes[i].error}`);
      if (steps[i].error) out.push(`${l.id} step-through: ${steps[i].error}`);
      // A step-through may skip repeated passes, but what it shows must be printed, in order.
      let from = 0;
      for (const { output } of l.stepThrough.frames) {
        if (!output) continue;
        const at = steps[i].stdout.indexOf(output.trimEnd(), from);
        if (at < 0) out.push(`${l.id} step-through shows ${JSON.stringify(output)}, Python prints ${JSON.stringify(steps[i].stdout)}`);
        else from = at + output.trimEnd().length;
      }
      return out;
    });
    expect(problems).toEqual([]);
  });

  it.skipIf(!python)("accepts a correct answer to every task, and never the untouched starter", () => {
    const tasks = ALL_LESSONS.flatMap((l) =>
      [...l.modifyTasks, l.makeTask].map((t, i) => ({ ...t, name: `${l.id} task ${i + 1}`, answer: solutionsFor(l)[i] })),
    );
    const grade = (pick: (t: (typeof tasks)[number]) => string) =>
      runGrader(tasks.map((t) => ({ code: pick(t), stdins: t.tests.map((c) => c.stdin) })));
    const answers = grade((t) => t.answer);
    const starters = grade((t) => t.starterCode);
    const problems = tasks.flatMap((t, i) => {
      const right = verdict(t.tests, t.methodCheck, answers[i]);
      const untouched = verdict(t.tests, t.methodCheck, starters[i]);
      return [
        ...(right === "pass" ? [] : [`${t.name}: correct answer refused, ${right}`]),
        ...(untouched === "pass" ? [`${t.name}: the starter code already passes`] : []),
        ...(untouched.startsWith("rule") ? [`${t.name}: starter prints the answer, ${untouched}`] : []),
      ];
    });
    expect(tasks).toHaveLength(ALL_LESSONS.length * 3);
    expect(problems).toEqual([]);
  });
});
