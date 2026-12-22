export interface SampleLesson {
  id: string;
  title: string;
  status: "done" | "current" | "locked";
  stars: 0 | 1 | 2 | 3;
}

export interface SampleWorld {
  id: string;
  number: number;
  title: string;
  theme: string;
  mode: "Blocks" | "Bridge" | "Python" | "AI";
  status: "done" | "current" | "locked";
  starsEarned: number;
  starsTotal: number;
  bossProject: string;
  lessons: SampleLesson[];
}

export const sampleWorlds: SampleWorld[] = [
  {
    id: "w01",
    number: 1,
    title: "Robot Village",
    theme: "Instructions, sequence & debugging",
    mode: "Blocks",
    status: "done",
    starsEarned: 11,
    starsTotal: 12,
    bossProject: "Guide a robot home",
    lessons: [
      { id: "w01-l01", title: "Step by Step", status: "done", stars: 3 },
      { id: "w01-l02", title: "Turn Around the Well", status: "done", stars: 3 },
      { id: "w01-l03", title: "Fix the Mixed-Up Map", status: "done", stars: 2 },
      { id: "w01-boss", title: "Boss: Guide a Robot Home", status: "done", stars: 3 },
    ],
  },
  {
    id: "w02",
    number: 2,
    title: "Loop Jungle",
    theme: "Repeat, patterns & events",
    mode: "Blocks",
    status: "current",
    starsEarned: 5,
    starsTotal: 12,
    bossProject: "Draw a garden",
    lessons: [
      { id: "w02-l01", title: "Repeat the Footsteps", status: "done", stars: 3 },
      { id: "w02-l02", title: "Tile Patterns", status: "done", stars: 2 },
      { id: "w02-l03", title: "Mango Garden Loops", status: "current", stars: 0 },
      { id: "w02-boss", title: "Boss: Draw a Garden", status: "locked", stars: 0 },
    ],
  },
  {
    id: "w03",
    number: 3,
    title: "Choice Castle",
    theme: "Conditions, true/false & variables",
    mode: "Blocks",
    status: "locked",
    starsEarned: 0,
    starsTotal: 12,
    bossProject: "Locked maze",
    lessons: [
      { id: "w03-l01", title: "If the Gate Is Open", status: "locked", stars: 0 },
      { id: "w03-l02", title: "True or False Keys", status: "locked", stars: 0 },
      { id: "w03-l03", title: "Score Counter", status: "locked", stars: 0 },
      { id: "w03-boss", title: "Boss: Locked Maze", status: "locked", stars: 0 },
    ],
  },
  {
    id: "w04",
    number: 4,
    title: "Bridge to Python",
    theme: "Blocks beside Python, print & indentation",
    mode: "Bridge",
    status: "locked",
    starsEarned: 0,
    starsTotal: 12,
    bossProject: "Greeting card",
    lessons: [
      { id: "w04-l01", title: "Meet print()", status: "locked", stars: 0 },
      { id: "w04-l02", title: "Spaces Matter!", status: "locked", stars: 0 },
      { id: "w04-boss", title: "Boss: Eid Greeting Card", status: "locked", stars: 0 },
    ],
  },
  {
    id: "w05",
    number: 5,
    title: "Variable Valley",
    theme: "Data types, input(), conversion & math",
    mode: "Python",
    status: "locked",
    starsEarned: 0,
    starsTotal: 12,
    bossProject: "Snack shop bill",
    lessons: [
      { id: "w05-l01", title: "Boxes With Names", status: "locked", stars: 0 },
      { id: "w05-l02", title: "Mango Market Math", status: "locked", stars: 0 },
      { id: "w05-boss", title: "Boss: Snack Shop Bill", status: "locked", stars: 0 },
    ],
  },
];

export const sampleParentChildren = [
  {
    id: "amina",
    nickname: "Amina",
    grade: 5,
    currentWorld: "World 2: Loop Jungle",
    lessonsCompleted: 6,
    totalLessons: 48,
    starsEarned: 16,
    streakDays: 4,
    freezesLeft: 1,
    strengths: ["Giving step-by-step instructions", "Spotting repeating patterns"],
    needsPractice: ["Checking the order of steps when debugging"],
    recentActivity: [
      {
        when: "Today",
        summary: 'Finished "Tile Patterns" in Loop Jungle',
        stars: 2 as const,
        hintsUsed: 1,
      },
      {
        when: "Yesterday",
        summary: 'Finished "Repeat the Footsteps" in Loop Jungle',
        stars: 3 as const,
        hintsUsed: 0,
      },
      {
        when: "2 days ago",
        summary: 'Completed Boss Project: "Guide a Robot Home"',
        stars: 3 as const,
        hintsUsed: 1,
      },
    ],
  },
  {
    id: "bilal",
    nickname: "Bilal",
    grade: 7,
    currentWorld: "World 5: Variable Valley",
    lessonsCompleted: 18,
    totalLessons: 48,
    starsEarned: 47,
    streakDays: 6,
    freezesLeft: 2,
    strengths: ["Writing Python print() statements", "Fixing indentation bugs"],
    needsPractice: ["Turning text from input() into numbers with int()"],
    recentActivity: [
      {
        when: "Today",
        summary: 'Practiced "Mango Market Math" in Variable Valley',
        stars: 2 as const,
        hintsUsed: 2,
      },
      {
        when: "Yesterday",
        summary: 'Completed Boss Project: "Eid Greeting Card"',
        stars: 3 as const,
        hintsUsed: 0,
      },
    ],
  },
];
