import { INITIAL_COMPLETED_LESSONS } from "@/data/curriculum";

const PROGRESS_KEY = "pylo:local-progress:v1";

export type ProgressMap = Record<string, 1 | 2 | 3>;

export function loadProgress(): ProgressMap {
  if (typeof window === "undefined") return { ...INITIAL_COMPLETED_LESSONS };
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...INITIAL_COMPLETED_LESSONS };
    const parsed = JSON.parse(raw) as ProgressMap;
    return { ...INITIAL_COMPLETED_LESSONS, ...parsed };
  } catch {
    return { ...INITIAL_COMPLETED_LESSONS };
  }
}

export function saveLessonStars(lessonId: string, stars: 1 | 2 | 3): ProgressMap {
  const current = loadProgress();
  const prevStars = current[lessonId] ?? 0;
  const next: ProgressMap = {
    ...current,
    [lessonId]: (Math.max(prevStars, stars) as 1 | 2 | 3),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}
