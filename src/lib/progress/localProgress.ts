import { LESSONS_BY_ID } from "@/data/curriculum";

const PROGRESS_KEY = "pylo:visitor-progress:v2";

export type ProgressMap = Record<string, 1 | 2 | 3>;

export interface ChildLearningState {
  name: string;
  avatar: string;
  grade: number | null;
  placementWorld: number;
  isAuthenticated: boolean;
  completed: ProgressMap;
  starsEarned: number;
  streakDays: number;
  freezesLeft: number;
  lastActiveDate: string | null;
}

export function createEmptyLearningState(): ChildLearningState {
  return {
    name: "Explorer",
    avatar: "snow-leopard",
    grade: null,
    placementWorld: 1,
    isAuthenticated: false,
    completed: {},
    starsEarned: 0,
    streakDays: 0,
    freezesLeft: 0,
    lastActiveDate: null,
  };
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(prevIso: string, currIso: string): number {
  const a = Date.parse(`${prevIso}T00:00:00Z`);
  const b = Date.parse(`${currIso}T00:00:00Z`);
  return Math.round((b - a) / (24 * 60 * 60 * 1000));
}

export function loadLocalLearningState(): ChildLearningState {
  if (typeof window === "undefined") return createEmptyLearningState();
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return createEmptyLearningState();
    const parsed = JSON.parse(raw) as Partial<ChildLearningState>;
    const completed = parsed.completed ?? {};
    const starsEarned = Object.values(completed).reduce((s, n) => s + n, 0);
    return {
      ...createEmptyLearningState(),
      ...parsed,
      completed,
      starsEarned,
      isAuthenticated: false,
    };
  } catch {
    return createEmptyLearningState();
  }
}

export function saveLocalLessonCompletion(
  lessonId: string,
  stars: 1 | 2 | 3,
): ChildLearningState {
  const curr = loadLocalLearningState();
  const prevStars: number = curr.completed[lessonId] ?? 0;
  const completed: ProgressMap = {
    ...curr.completed,
    [lessonId]: Math.max(prevStars, stars) as 1 | 2 | 3,
  };
  const starsEarned = Object.values(completed).reduce((s, n) => s + n, 0);

  const today = getTodayIso();
  let streakDays = curr.streakDays;
  let freezesLeft = curr.freezesLeft;
  const lastActiveDate = curr.lastActiveDate;

  if (!lastActiveDate) {
    streakDays = 1;
  } else {
    const diff = daysBetween(lastActiveDate, today);
    if (diff === 1) {
      streakDays += 1;
      if (streakDays % 3 === 0 && freezesLeft < 3) {
        freezesLeft += 1;
      }
    } else if (diff === 2 && freezesLeft > 0) {
      freezesLeft -= 1;
      streakDays += 1;
    } else if (diff > 1) {
      streakDays = 1;
    }
  }

  // Completing a Boss Project for the first time earns +1 Streak Freeze (max 3)
  const isBoss = Boolean(LESSONS_BY_ID[lessonId]?.isBoss);
  if (isBoss && prevStars === 0 && freezesLeft < 3) {
    freezesLeft += 1;
  }

  const next: ChildLearningState = {
    ...curr,
    completed,
    starsEarned,
    streakDays,
    freezesLeft,
    lastActiveDate: today,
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

export function saveLocalPlacementWorld(worldNumber: number): ChildLearningState {
  const curr = loadLocalLearningState();
  const next: ChildLearningState = {
    ...curr,
    placementWorld: Math.max(curr.placementWorld || 1, Math.min(4, worldNumber)),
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
