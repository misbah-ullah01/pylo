import { describe, expect, it } from "vitest";
import { ALL_LESSONS, CURRICULUM_WORLDS } from "@/data/curriculum";
import { LECTURES, WORLD_INTROS } from "@/data/lectures";
import { python, runPython } from "./pythonBatch";

const scenes = Object.entries(LECTURES).flatMap(([id, l]) =>
  l.scenes.map((s) => ({ id, scene: s })),
);

describe("lectures", () => {
  it("covers every lesson and every world, with nothing left over", () => {
    expect(Object.keys(LECTURES).sort()).toEqual(ALL_LESSONS.map((l) => l.id).sort());
    expect(Object.keys(WORLD_INTROS).sort()).toEqual(
      CURRICULUM_WORLDS.map((w) => w.id).sort(),
    );
  });

  it("gives every lesson reasons, a recap and at least one check", () => {
    for (const [id, l] of Object.entries(LECTURES)) {
      expect(l.whyNow.length, id).toBeGreaterThan(120);
      expect(l.scenes.length, id).toBeGreaterThanOrEqual(2);
      expect(l.recap.length, id).toBe(3);
      expect(l.scenes.some((s) => s.check), id).toBe(true);
    }
  });

  it("has a valid answer for each check and one note per code line", () => {
    for (const { id, scene } of scenes) {
      if (scene.check) {
        expect(scene.check.options[scene.check.answer], id).toBeDefined();
      }
      const v = scene.visual;
      if (v?.kind === "code" && v.notes) {
        expect(v.notes.length, `${id}: ${scene.title}`).toBe(v.code.split("\n").length);
      }
    }
  });

  it.skipIf(!python)("prints exactly what real Python prints", () => {
    const samples = scenes.flatMap(({ id, scene }) =>
      scene.visual?.kind === "code" && scene.visual.output !== undefined
        ? [{ where: `${id}: ${scene.title}`, v: scene.visual }]
        : [],
    );
    const results = runPython(
      samples.map(({ v }) => ({ code: v.code, stdin: (v.stdin ?? []).join("\n") + "\n" })),
    );
    samples.forEach(({ where, v }, i) => {
      expect(results[i].stdout.trimEnd(), where).toBe(v.output);
      expect(results[i].error, where).toBe(v.error ?? "");
    });
  });
});
