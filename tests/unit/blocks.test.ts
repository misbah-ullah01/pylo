import * as Blockly from "blockly";
import { describe, expect, it } from "vitest";
import { ALL_LESSONS } from "@/data/curriculum";
import { LECTURES } from "@/data/lectures";
import { blocksFor, LAST_BLOCK_WORLD } from "@/lib/blocks/groups";
import { blocksToPython, registerPyloBlocks } from "@/lib/blocks/pyloBlocks";
import { pythonToBlocks } from "@/lib/blocks/pythonToBlocks";
import { PLAYGROUND_EXAMPLES } from "@/data/playgroundExamples";
import { solutionsFor } from "./modelSolutions";
import { batch, python } from "./pythonBatch";

/** Python for the blocks we would show, or null when there are none. */
function roundTrip(code: string): string | null {
  const state = pythonToBlocks(code);
  if (!state) return null;
  registerPyloBlocks();
  const ws = new Blockly.Workspace();
  try {
    Blockly.serialization.workspaces.load(state as unknown as Record<string, unknown>, ws);
    return blocksToPython(ws);
  } finally {
    ws.dispose();
  }
}

const early = ALL_LESSONS.filter((l) => l.worldNumber <= LAST_BLOCK_WORLD);

/** The same syntax tree, ignoring names of unused counters and how the turtle is set up. */
const SAME = `
import ast, json, sys
def tidy(code):
    tree = ast.parse(code)
    pens = {n.targets[0].id for n in tree.body if isinstance(n, ast.Assign) and "Turtle()" in ast.unparse(n.value)}
    tree.body = [n for n in tree.body if not isinstance(n, ast.Import) and not (isinstance(n, ast.Assign) and "Turtle()" in ast.unparse(n.value))]
    for n in ast.walk(tree):
        if isinstance(n, ast.Name) and n.id in pens: n.id = "turtle"
    return ast.dump(tree)
print(json.dumps([tidy(a) == tidy(b) for a, b in json.load(sys.stdin)]))
`;

describe("blocks", () => {
  it.skipIf(!python)("mean exactly the same as the Python they came from", () => {
    const codes = [
      ...early.flatMap((l) => [
        l.exampleCode,
        ...[...l.modifyTasks, l.makeTask].map((t) => t.starterCode),
        ...solutionsFor(l),
        ...LECTURES[l.id].scenes.flatMap((s) => (s.visual?.kind === "code" ? [s.visual.code] : [])),
      ]),
      "print(1 + 2 + 3)", "print(1 - (2 - 3))", "print((1 + 2) * 3)", "print(2 ** 3 ** 2)", "print((2 ** 3) ** 2)",
      "print(8 / (4 / 2) * 3)", "print(not (True and False) or 3 > 2)", "x = -5\nprint(x - -2)",
      "for i in range(3):\n    for j in range(2):\n        print(\"hi\")\n    print(i)\nprint(\"end\")",
    ];
    const pairs = codes.flatMap((c) => {
      const back = roundTrip(c);
      return back === null ? [] : [[c, back]];
    });
    const same = batch<boolean[]>(SAME, pairs);
    expect(pairs.filter((_, i) => !same[i])).toEqual([]);
    expect(pairs.length).toBeGreaterThan(200);
  });

  it("can solve every task that offers them", () => {
    const stuck = early.flatMap((l) =>
      [...l.modifyTasks, l.makeTask].flatMap((t, i) =>
        blocksFor(l, "task") && pythonToBlocks(t.starterCode) && !pythonToBlocks(solutionsFor(l)[i])
          ? [`${l.id} task ${i + 1}`]
          : [],
      ),
    );
    expect(stuck).toEqual([]);
  });

  it("can show every playground example", () => {
    for (const e of PLAYGROUND_EXAMPLES) expect(roundTrip(e.code), e.label).not.toBeNull();
  });

  it("are refused for code they cannot show", () => {
    for (const c of ['print(f"hi {x}")', "x = [1, 2]", "def f():\n    print(1)", 'print("a", end=" ")', "print(1", "1x = 5"]) {
      expect(pythonToBlocks(c), c).toBeNull();
    }
  });
});
