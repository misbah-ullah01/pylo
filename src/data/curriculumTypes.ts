import type { ExerciseTestCase, MethodCheckRules } from "@/lib/playground/types";

export type Direction = 0 | 1 | 2 | 3; // 0=East, 1=South, 2=West, 3=North

export type RobotCmd =
  | "forward"
  | "right"
  | "left"
  | { kind: "repeat"; times: number; body: ("forward" | "left" | "right")[] }
  | { kind: "if_rock"; action: "left" | "right" };

export interface MazeConfig {
  title: string;
  subtitle: string;
  gridSize: number;
  start: { x: number; y: number; dir: Direction };
  goal: { x: number; y: number };
  rocks: string[];
  starterCommands: RobotCmd[];
  maxSteps: number;
  allowRepeat?: boolean;
  allowIf?: boolean;
  requireRepeat?: boolean;
  requireIf?: boolean;
  maxBlocksToPass?: number;
  hint: string;
}

export interface StepThroughFrame {
  line: number;
  variables: Record<string, string>;
  note: string;
  output?: string;
}

export interface ExplainedQuestion {
  prompt: string;
  options: { label: string; isCode?: boolean; explanation: string }[];
  correctIndex: number;
}

export interface ModifyTask {
  title: string;
  instruction: string;
  starterCode: string;
  tests: ExerciseTestCase[];
  methodCheck?: MethodCheckRules;
  showTurtle?: boolean;
}

export interface MakeTask {
  goal: string;
  starterCode: string;
  tests: ExerciseTestCase[];
  methodCheck?: MethodCheckRules;
  showTurtle?: boolean;
  explainPrompt: string;
}

export interface BotCheckConfig {
  request: string;
  botCode: string;
  correctVerdict: "keep" | "fix" | "reject";
  reasons: string[];
  correctReasonIndex: number;
  explanation: string;
  fixedCode?: string;
}

export interface JigsawConfig {
  prompt: string;
  scrambledLines: string[];
  correctOrder: string[];
}

export interface CastleGuardConfig {
  goal: string;
  visitors: { name: string; traits: string; shouldEnter: boolean }[];
  ruleOptions: { label: string; allowedVisitors: string[] }[];
  correctRuleIndex: number;
}

export interface PromptPilotConfig {
  goal: string;
  prompts: { text: string; isClear: boolean; botOutput: string; feedback: string }[];
}

export interface TrainClassifierConfig {
  scenario: string;
  biasedSummary: string;
  balancedSummary: string;
  biasedResult: string;
  balancedResult: string;
}

export interface LessonData {
  id: string;
  worldId: string;
  worldNumber: number;
  worldTitle: string;
  orderLabel: string;
  title: string;
  concept: string;
  estimatedMinutes: number;
  isBoss?: boolean;
  nextLessonId?: string;
  gameEngineTag: string;

  // Stage 0: Hook (<= 60 words, one clear idea)
  hook: string;
  // Every example has an interactive Python code snippet ready to run/edit!
  exampleCode: string;
  exampleShowTurtle?: boolean;

  // Stage 1 & 2: Predict (FIRST, before Run!)
  predict: ExplainedQuestion;

  // Stage 3: Investigate (Step-Through + Why questions + 2 spaced review questions)
  stepThrough: {
    codeLines: string[];
    frames: StepThroughFrame[];
  };
  investigateQuestions: ExplainedQuestion[];
  reviewQuestions: ExplainedQuestion[];

  // Optional specialized interactive game widget (G1-G14)
  maze?: MazeConfig;
  jigsaw?: JigsawConfig;
  castleGuard?: CastleGuardConfig;
  promptPilot?: PromptPilotConfig;
  trainClassifier?: TrainClassifierConfig;

  // Stage 4: Modify (2 tasks: easy -> harder)
  modifyTasks: [ModifyTask, ModifyTask];

  // Stage 5: Make (goal, not steps + explain one line for 3rd star)
  makeTask: MakeTask;

  // Stage 6: Bot Check (scripted vibe coding in every lesson!)
  botCheck: BotCheckConfig;

  // 3-Level Progressive Hints (1: question, 2: where to look, 3: partial example)
  hints: [string, string, string];
}

/** A lesson as written. Where it sits in the course is worked out in curriculum.ts. */
export type RawLesson = Omit<
  LessonData,
  "worldId" | "worldNumber" | "worldTitle" | "orderLabel" | "nextLessonId"
>;

export interface WorldCurriculum {
  id: string;
  number: number;
  title: string;
  theme: string;
  mode: "Blocks" | "Bridge" | "Python" | "Vibe AI" | "Data & AI";
  bossProject: string;
  bossLessonId: string;
  lessonIds: string[];
}
