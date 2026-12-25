import type { LessonData, RawLesson, WorldCurriculum } from "./curriculumTypes";
import { EARLY_WORLD_LESSONS } from "./worlds/earlyWorlds";
import { FOUNDATION_LESSONS, PRINT_STORE_RETURN } from "./worlds/foundationWorlds";
import { CORE_PYTHON_LESSONS } from "./worlds/corePythonWorlds";
import { ADVANCED_WORLD_LESSONS } from "./worlds/advancedWorlds";

export * from "./curriculumTypes";

/**
 * The course, in teaching order. This list is the only place that decides it:
 * a lesson's world, number and neighbours all follow from here. An id never
 * changes, because saved progress is stored under it.
 */
export const CURRICULUM_WORLDS: WorldCurriculum[] = [
  {
    id: "w01",
    number: 1,
    title: "Robot Village",
    theme: "Sequence, turning & debugging (Blocks)",
    mode: "Blocks",
    bossProject: "Guide Robo-Pip home (6x6)",
    bossLessonId: "w01-boss",
    lessonIds: ["w01-l01", "w01-l02", "w01-l03", "w01-boss"],
  },
  {
    id: "w04",
    number: 2,
    title: "Print Palace",
    theme: "print, text, numbers and sums",
    mode: "Python",
    bossProject: "Eid greeting card",
    bossLessonId: "w04-boss",
    lessonIds: ["w04-l01", "w04-l02", "w04-l03", "w04-l04", "w04-l05", "w04-boss"],
  },
  {
    id: "w05",
    number: 3,
    title: "Variable Valley",
    theme: "Variables, data types, maths, input and f-strings",
    mode: "Python",
    bossProject: "Mango shop bill calculator",
    bossLessonId: "w05-boss",
    lessonIds: ["w05-l01", "w03-l03", "w05-l05", "w05-l02", "w05-l06", "w05-l03", "w05-l04", "w05-l07", "w05-boss"],
  },
  {
    id: "w03",
    number: 4,
    title: "Choice Castle",
    theme: "Comparing, True and False, if and else",
    mode: "Python",
    bossProject: "The Castle Guard",
    bossLessonId: "w03-boss",
    lessonIds: ["w06-l01", "w03-l01", "w03-l02", "w03-boss"],
  },
  {
    id: "w06",
    number: 5,
    title: "Decision Desert",
    theme: "if, elif, else, comparisons & and/or",
    mode: "Python",
    bossProject: "Quiz game with a score",
    bossLessonId: "w06-boss",
    lessonIds: ["w06-l02", "w06-l03", "w06-l04", "w06-boss"],
  },
  {
    id: "w02",
    number: 6,
    title: "Loop Jungle",
    theme: "Patterns, repeating and range",
    mode: "Python",
    bossProject: "Garden path in fewest blocks",
    bossLessonId: "w02-boss",
    lessonIds: ["w02-l01", "w02-l02", "w02-l03", "w02-l04", "w02-boss"],
  },
  {
    id: "w07",
    number: 7,
    title: "Loop Lagoon",
    theme: "for, range, while, turtle & running totals",
    mode: "Python",
    bossProject: "Cricket over scorer",
    bossLessonId: "w07-boss",
    lessonIds: ["w07-l01", "w07-l02", "w07-l03", "w07-l04", "w07-l05", "w07-boss"],
  },
  {
    id: "w08",
    number: 8,
    title: "List Lake",
    theme: "Lists, indexes & looping over collections",
    mode: "Python",
    bossProject: "Class library manager",
    bossLessonId: "w08-boss",
    lessonIds: ["w08-l01", "w08-l02", "w08-l03", "w08-l04", "w08-boss"],
  },
  {
    id: "w09",
    number: 9,
    title: "Function Forge",
    theme: "Functions, parameters, return & decomposition",
    mode: "Python",
    bossProject: "Multan tile pattern designer",
    bossLessonId: "w09-boss",
    lessonIds: ["w09-l01", "w09-l02", "w09-l03", "w09-l06", "w09-l04", "w09-l05", "w09-boss"],
  },
  {
    id: "w10",
    number: 10,
    title: "Game Galaxy",
    theme: "Random numbers, game loops, planning & testing",
    mode: "Python",
    bossProject: "Secret number adventure",
    bossLessonId: "w10-boss",
    lessonIds: ["w10-l01", "w10-l02", "w10-l03", "w10-l04", "w10-boss"],
  },
  {
    id: "w11",
    number: 11,
    title: "AI Co-Pilot Bay",
    theme: "Specifying, prompting, reading, testing & fixing AI code",
    mode: "Vibe AI",
    bossProject: "Build & explain an AI-assisted app",
    bossLessonId: "w11-boss",
    lessonIds: [
      "w11-l01",
      "w11-l02",
      "w11-l03",
      "w11-l04",
      "w11-l05",
      "w11-l06",
      "w11-boss",
    ],
  },
  {
    id: "w12",
    number: 12,
    title: "Data Desert",
    theme: "Tables, averages, charts & misleading data",
    mode: "Data & AI",
    bossProject: "Class survey investigator",
    bossLessonId: "w12-boss",
    lessonIds: ["w12-l01", "w12-l02", "w12-l03", "w12-l04", "w12-boss"],
  },
  {
    id: "w13",
    number: 13,
    title: "Thinking Machines",
    theme: "Learning from examples, errors, fairness & privacy",
    mode: "Data & AI",
    bossProject: "Final capstone & family demo",
    bossLessonId: "w13-boss",
    lessonIds: ["w13-l01", "w13-l02", "w13-l03", "w13-l04", "w13-boss"],
  },
];

const RAW: Record<string, RawLesson> = Object.fromEntries(
  [
    ...EARLY_WORLD_LESSONS,
    ...FOUNDATION_LESSONS,
    PRINT_STORE_RETURN,
    ...CORE_PYTHON_LESSONS,
    ...ADVANCED_WORLD_LESSONS,
  ].map((l) => [l.id, l]),
);

export const LESSON_SEQUENCE: string[] = CURRICULUM_WORLDS.flatMap((w) => w.lessonIds);

export const ALL_LESSONS: LessonData[] = CURRICULUM_WORLDS.flatMap((w) =>
  w.lessonIds.map((id, i) => ({
    ...RAW[id],
    worldId: w.id,
    worldNumber: w.number,
    worldTitle: `World ${w.number}: ${w.title}`,
    orderLabel: `Lesson ${i + 1} of ${w.lessonIds.length}`,
    nextLessonId: LESSON_SEQUENCE[LESSON_SEQUENCE.indexOf(id) + 1],
  })),
);

export const LESSONS_BY_ID: Record<string, LessonData> = Object.fromEntries(
  ALL_LESSONS.map((l) => [l.id, l]),
);

/**
 * Unlock rules (Plan Section 3.3 & B3):
 * - Lesson 1 of World 1 is always unlocked.
 * - If learner completed the Placement Check (placementWorld >= worldNumber), lesson 1 of that world is unlocked.
 * - Within a world, finishing lesson N unlocks lesson N+1.
 * - A new world unlocks by finishing the previous world's Boss Project (no confusing star-count mismatch!).
 */
export function isLessonUnlocked(
  lessonId: string,
  completed: Record<string, number>,
  placementWorld = 1,
): boolean {
  const idx = LESSON_SEQUENCE.indexOf(lessonId);
  if (idx <= 0) return true;
  if ((completed[lessonId] ?? 0) > 0) return true;

  const lesson = LESSONS_BY_ID[lessonId];
  if (
    lesson &&
    lesson.worldNumber <= placementWorld &&
    CURRICULUM_WORLDS[lesson.worldNumber - 1].lessonIds[0] === lessonId
  ) {
    return true;
  }

  const prevId = LESSON_SEQUENCE[idx - 1];
  return (completed[prevId] ?? 0) > 0;
}

export function getNextLessonId(
  completed: Record<string, number>,
  placementWorld = 1,
): string {
  // Prefer the first uncompleted unlocked lesson at or above placementWorld
  const startIdx =
    placementWorld > 1
      ? Math.max(
          0,
          LESSON_SEQUENCE.indexOf(CURRICULUM_WORLDS[placementWorld - 1]?.lessonIds[0]),
        )
      : 0;

  for (let i = startIdx; i < LESSON_SEQUENCE.length; i++) {
    const id = LESSON_SEQUENCE[i];
    if (!completed[id] && isLessonUnlocked(id, completed, placementWorld)) {
      return id;
    }
  }
  return LESSON_SEQUENCE.find((id) => !completed[id]) ?? LESSON_SEQUENCE[0];
}
