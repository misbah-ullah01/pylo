import { describe, expect, it } from "vitest";
import { LESSON_SEQUENCE } from "@/data/curriculum";
import { GLOSSARY } from "@/data/glossary";
import { scanCourse } from "./conceptScan";
import { python, runPython } from "./pythonBatch";

const entries = GLOSSARY.flatMap((g) => g.entries);

describe("look it up", () => {
  it("names each word once and points to a real lesson", () => {
    expect(new Set(entries.map((e) => e.term)).size).toBe(entries.length);
    for (const e of entries) expect(LESSON_SEQUENCE, e.term).toContain(e.lessonId);
  });

  it.skipIf(!python)("has examples that run", () => {
    const results = runPython(entries.map((e) => ({ code: e.example, stdin: "Sana\n" })));
    entries.forEach((e, i) => expect(results[i].error, e.term).toBe(""));
  });

  it.skipIf(!python)("lists every idea, and no lesson uses one before it is taught", () => {
    const taught = new Map(entries.flatMap((e) => e.features.map((f) => [f, LESSON_SEQUENCE.indexOf(e.lessonId)])));
    // The first world only shows print and the turtle as blocks. ".upper()" is met in the library project.
    taught.set("print()", 0);
    taught.set(".upper()", LESSON_SEQUENCE.indexOf("w08-boss"));
    const early = scanCourse()
      .filter((u) => !u.where.startsWith("bot")) // The bot makes mistakes on purpose.
      .flatMap((u) =>
        u.features
          .filter((f) => !((taught.get(f) ?? Infinity) <= LESSON_SEQUENCE.indexOf(u.lessonId)))
          .map((f) => `${u.lessonId} ${u.where} uses ${f}`),
      );
    expect(early).toEqual([]);
  });
});
