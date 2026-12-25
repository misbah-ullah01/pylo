/** The drawers of the block toolbox. Lessons open only the ones already taught. */
export type BlockGroup = "say" | "draw" | "maths" | "remember" | "ask" | "decide" | "repeat";

export const ALL_GROUPS: BlockGroup[] = ["draw", "say", "repeat", "remember", "ask", "decide", "maths"];

/** Worlds up to this one can be done with blocks. After it, lists and functions need typing. */
export const LAST_BLOCK_WORLD = 7;

export function groupsForWorld(world: number): BlockGroup[] {
  const from: Record<BlockGroup, number> = {
    say: 1, draw: 1, maths: 2, remember: 3, ask: 3, decide: 4, repeat: 6,
  };
  // Drawing opens the course, then rests until the turtle lessons.
  return (Object.keys(from) as BlockGroup[]).filter(
    (g) => from[g] <= world && (g !== "draw" || world === 1 || world === LAST_BLOCK_WORLD),
  );
}

/** Their tasks need print options or f-strings, which have no blocks. */
const TYPED_ONLY = ["w04-l04", "w05-l07"];

export interface BlocksOffer {
  groups: BlockGroup[];
  /** Show the blocks first. The learner can switch to Python at any time. */
  first: boolean;
}

/** Which blocks a lesson's boxes offer, or undefined when it is typing only. */
export function blocksFor(
  lesson: { id: string; worldNumber: number },
  part: "sample" | "task",
): BlocksOffer | undefined {
  if (lesson.worldNumber > LAST_BLOCK_WORLD) return undefined;
  if (part === "task" && TYPED_ONLY.includes(lesson.id)) return undefined;
  return { groups: groupsForWorld(lesson.worldNumber), first: lesson.worldNumber === 1 };
}
