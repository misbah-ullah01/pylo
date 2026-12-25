import type { Metadata } from "next";
import { WorldMap } from "@/components/map/WorldMap";
import { ALL_LESSONS, CURRICULUM_WORLDS } from "@/data/curriculum";
import { LECTURES, WORLD_INTROS } from "@/data/lectures";

export const metadata: Metadata = {
  title: "Lessons",
  description: `All ${CURRICULUM_WORLDS.length} worlds and ${ALL_LESSONS.length} lessons, in order, with the reason each one comes where it does.`,
};

export default function WorldMapPage() {
  // Only the lecture questions go to the browser here, not the full lectures.
  const questions = Object.fromEntries(
    Object.entries(LECTURES).map(([id, lecture]) => [id, lecture.question]),
  );
  return <WorldMap questions={questions} intros={WORLD_INTROS} />;
}
