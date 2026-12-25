import type {
  AstRequirement,
  ExerciseTestCase,
  MethodCheckRules,
} from "@/lib/playground/types";
import type { RawLesson, StepThroughFrame } from "../curriculumTypes";

interface CompactLessonSpec {
  id: string;
  title: string;
  concept: string;
  isBoss?: boolean;
  gameEngineTag: string;
  hook: string;
  exampleCode: string;
  exampleShowTurtle?: boolean;
  predictPrompt: string;
  predictCorrect: string;
  predictCorrectWhy: string;
  predictWrong1: string;
  predictWrong1Why: string;
  predictWrong2: string;
  predictWrong2Why: string;
  frames: StepThroughFrame[];
  whyPrompt: string;
  whyCorrect: string;
  whyCorrectWhy: string;
  whyWrong1: string;
  whyWrong1Why: string;
  review1Prompt: string;
  review1Correct: string;
  review1Wrong: string;
  review2Prompt: string;
  review2Correct: string;
  review2Wrong: string;
  mod1Title: string;
  mod1Instr: string;
  mod1Starter: string;
  mod1Tests: ExerciseTestCase[];
  /** Rules for Modify 1 only. */
  mod1Rules?: MethodCheckRules;
  mod2Title: string;
  mod2Instr: string;
  mod2Starter: string;
  mod2Tests: ExerciseTestCase[];
  /** Rules for Modify 2 only: ask just for what a right answer to it needs. */
  mod2Rules?: MethodCheckRules;
  makeGoal: string;
  makeStarter: string;
  makeTests: ExerciseTestCase[];
  /** Rules for the Make task. */
  mustUseAst?: AstRequirement[];
  turtleCheck?: MethodCheckRules["turtleCheck"];
  explainPrompt: string;
  botRequest: string;
  botCode: string;
  botVerdict: "keep" | "fix" | "reject";
  botRightReason: string;
  botWrongReason1: string;
  botWrongReason2: string;
  botExplanation: string;
  botFixedCode?: string;
  hints: [string, string, string];
}

export function buildPrimmLesson(s: CompactLessonSpec): RawLesson {
  const methodCheck: MethodCheckRules | undefined =
    s.mustUseAst || s.turtleCheck
      ? { mustUseAst: s.mustUseAst, turtleCheck: s.turtleCheck }
      : undefined;

  return {
    id: s.id,
    title: s.title,
    concept: s.concept,
    estimatedMinutes: s.isBoss ? 20 : 15,
    isBoss: s.isBoss,
    gameEngineTag: s.gameEngineTag,
    hook: s.hook,
    exampleCode: s.exampleCode,
    exampleShowTurtle: s.exampleShowTurtle,
    predict: {
      prompt: s.predictPrompt,
      options: [
        { label: s.predictCorrect, explanation: s.predictCorrectWhy },
        { label: s.predictWrong1, explanation: s.predictWrong1Why },
        { label: s.predictWrong2, explanation: s.predictWrong2Why },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: s.exampleCode.split("\n"),
      frames: s.frames,
    },
    investigateQuestions: [
      {
        prompt: s.whyPrompt,
        options: [
          { label: s.whyCorrect, explanation: s.whyCorrectWhy },
          { label: s.whyWrong1, explanation: s.whyWrong1Why },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: s.review1Prompt,
        options: [
          { label: s.review1Correct, explanation: "Yes, you remembered." },
          { label: s.review1Wrong, explanation: `Not this time. The answer is: ${s.review1Correct}.` },
        ],
        correctIndex: 0,
      },
      {
        prompt: s.review2Prompt,
        options: [
          { label: s.review2Correct, explanation: "Yes, that is right." },
          { label: s.review2Wrong, explanation: `Not this time. The answer is: ${s.review2Correct}.` },
        ],
        correctIndex: 0,
      },
    ],
    modifyTasks: [
      {
        title: s.mod1Title,
        instruction: s.mod1Instr,
        starterCode: s.mod1Starter,
        tests: s.mod1Tests,
        methodCheck: s.mod1Rules,
        showTurtle: s.exampleShowTurtle,
      },
      {
        title: s.mod2Title,
        instruction: s.mod2Instr,
        starterCode: s.mod2Starter,
        tests: s.mod2Tests,
        methodCheck: s.mod2Rules,
        showTurtle: s.exampleShowTurtle,
      },
    ],
    makeTask: {
      goal: s.makeGoal,
      starterCode: s.makeStarter,
      tests: s.makeTests,
      methodCheck,
      showTurtle: s.exampleShowTurtle,
      explainPrompt: s.explainPrompt,
    },
    botCheck: {
      request: s.botRequest,
      botCode: s.botCode,
      correctVerdict: s.botVerdict,
      reasons: [s.botRightReason, s.botWrongReason1, s.botWrongReason2],
      correctReasonIndex: 0,
      explanation: s.botExplanation,
      fixedCode: s.botFixedCode,
    },
    hints: s.hints,
  };
}
