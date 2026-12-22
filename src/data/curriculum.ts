import type { ExerciseTestCase } from "@/lib/playground/types";

export type RobotCmd = "forward" | "right" | "left";
export type Direction = 0 | 1 | 2 | 3; // 0=East, 1=South, 2=West, 3=North

export interface MazeConfig {
  title: string;
  subtitle: string;
  gridSize: number;
  start: { x: number; y: number; dir: Direction };
  goal: { x: number; y: number };
  rocks: string[]; // "x,y"
  starterCommands: RobotCmd[];
  maxSteps: number;
  hint: string;
}

export interface ConceptCard {
  badge: string;
  title: string;
  body: string;
  example?: string;
}

export interface PredictQuestion {
  prompt: string;
  subtext: string;
  options: { label: string; isCode?: boolean; explanation: string }[];
  correctIndex: number;
}

export interface RecallQuestion {
  q: string;
  choices: string[];
  answer: number;
}

export interface PythonTask {
  filename: string;
  goal: string;
  starter: string;
  tests: ExerciseTestCase[];
  hints: [string, string, string];
  successMessage: string;
}

export interface LessonData {
  id: string;
  worldId: string;
  worldTitle: string;
  orderLabel: string;
  title: string;
  estimatedMinutes: number;
  isBoss?: boolean;
  nextLessonId?: string;
  story: {
    heading: string;
    paragraphs: string[];
    analogyTitle: string;
    analogyText: string;
  };
  concepts: ConceptCard[];
  maze?: MazeConfig;
  predict: PredictQuestion;
  pythonTask?: PythonTask;
  recall: [RecallQuestion, RecallQuestion, RecallQuestion];
}

export interface WorldCurriculum {
  id: string;
  number: number;
  title: string;
  theme: string;
  mode: "Blocks" | "Bridge" | "Python" | "AI";
  bossProject: string;
  lessonIds: string[];
}

export const CURRICULUM_WORLDS: WorldCurriculum[] = [
  {
    id: "w01",
    number: 1,
    title: "Robot Village",
    theme: "Instructions, sequence & debugging (zero coding needed)",
    mode: "Blocks",
    bossProject: "Guide a robot home",
    lessonIds: ["w01-l01", "w01-l02", "w01-l03", "w01-boss"],
  },
  {
    id: "w02",
    number: 2,
    title: "Loop Jungle",
    theme: "Spotting patterns & repeating steps cleanly",
    mode: "Blocks",
    bossProject: "Draw a garden",
    lessonIds: ["w02-l01", "w02-l02", "w02-boss"],
  },
  {
    id: "w04",
    number: 4,
    title: "Bridge to Python",
    theme: "Your very first Python lines: print(), quotes & fixing tiny bugs",
    mode: "Bridge",
    bossProject: "Eid greeting card",
    lessonIds: ["w04-l01", "w04-l02", "w04-boss"],
  },
];

export const LESSONS_BY_ID: Record<string, LessonData> = {
  // ================= WORLD 1: ROBOT VILLAGE =================
  "w01-l01": {
    id: "w01-l01",
    worldId: "w01",
    worldTitle: "World 1: Robot Village",
    orderLabel: "Lesson 1 of 4",
    title: "What Is a Program? (Step by Step)",
    estimatedMinutes: 10,
    nextLessonId: "w01-l02",
    story: {
      heading: "Meet Robo-Pip in Robot Village!",
      paragraphs: [
        "Have you ever wondered how a phone, a game, or a robot knows what to do? Inside every computer is a super-fast helper — but it cannot think or guess on its own.",
        "If you tell a friend 'go get water', they already know how to walk to the kitchen and open the tap. A robot does NOT know that! You have to give it tiny, exact steps, one after another.",
        "A list of clear, exact steps for a computer is called a program — and writing those steps is called coding!",
      ],
      analogyTitle: "Real-Life Example: Wearing Shoes",
      analogyText:
        "Step 1: Put on your socks. Step 2: Put on your shoes. Step 3: Tie the laces. If you swap Step 1 and Step 2, you end up wearing socks OVER your shoes! Order matters!",
    },
    concepts: [
      {
        badge: "New Word 1",
        title: "Instruction",
        body: "One single, clear action a computer can obey — like 'Step Forward 1 tile'.",
      },
      {
        badge: "New Word 2",
        title: "Sequence",
        body: "Putting instructions in the exact right order, from Step 1 to the last step.",
      },
      {
        badge: "New Word 3",
        title: "Program",
        body: "A complete list of instructions that solves a task from start to finish.",
      },
    ],
    maze: {
      title: "Practice: Walk Straight to the Flag",
      subtitle:
        "Robo-Pip is facing right (➤). Count the empty squares to the flag and add Step Forward blocks!",
      gridSize: 4,
      start: { x: 0, y: 1, dir: 0 },
      goal: { x: 3, y: 1 },
      rocks: ["1,0", "2,2"],
      starterCommands: ["forward"],
      maxSteps: 6,
      hint: "The flag is 3 tiles straight ahead. You already have 1 Step Forward — add 2 more!",
    },
    predict: {
      prompt:
        "If Robo-Pip needs to walk 3 tiles forward, how many 'Step Forward' blocks does it need?",
      subtext: "Each Step Forward moves the robot by exactly 1 tile.",
      options: [
        {
          label: "1 Step Forward block",
          explanation: "1 block only moves 1 tile, so the robot stops too early.",
        },
        {
          label: "3 Step Forward blocks",
          explanation:
            "Correct! 1 tile + 1 tile + 1 tile = 3 tiles right to the flag.",
        },
        {
          label: "0 blocks — the robot will guess",
          explanation: "Robots never guess; they only follow your instructions.",
        },
      ],
      correctIndex: 1,
    },
    recall: [
      {
        q: "What is a computer program?",
        choices: [
          "A list of clear steps in the right order",
          "A robot guessing what you want",
          "A charger cable",
        ],
        answer: 0,
      },
      {
        q: "What does 'sequence' mean in coding?",
        choices: [
          "Making the screen brighter",
          "The exact order in which steps run",
          "Deleting all your work",
        ],
        answer: 1,
      },
      {
        q: "Why did the socks-and-shoes example fail when swapped?",
        choices: [
          "Because shoes are heavy",
          "Because order matters in a sequence",
          "Because computers don't like socks",
        ],
        answer: 1,
      },
    ],
  },

  "w01-l02": {
    id: "w01-l02",
    worldId: "w01",
    worldTitle: "World 1: Robot Village",
    orderLabel: "Lesson 2 of 4",
    title: "Turning Corners Around the Well",
    estimatedMinutes: 12,
    nextLessonId: "w01-l03",
    story: {
      heading: "Watch Out for the Village Rocks!",
      paragraphs: [
        "Roads in Robot Village aren't always straight! Sometimes a big rock or village well blocks the path right in front of Robo-Pip.",
        "When you give a robot a 'Turn Left' or 'Turn Right' instruction, it turns in place — it does NOT step onto the next square yet! You still need 'Step Forward' after turning.",
      ],
      analogyTitle: "Try It With Your Own Feet!",
      analogyText:
        "Stand up and turn right. Notice you are still standing on the same spot! You only move forward when you take a step.",
    },
    concepts: [
      {
        badge: "Key Rule",
        title: "Turn ≠ Move",
        body: "Turn Left and Turn Right only change which way the robot faces. They don't move it to a new square.",
      },
      {
        badge: "Robot's View",
        title: "Think Like the Robot",
        body: "Always imagine standing inside the robot's arrow (➤) to decide which side is left and which is right.",
      },
      {
        badge: "Plan Ahead",
        title: "Break Big Paths Into Pieces",
        body: "Walk to the corner first, turn, then walk to the flag!",
      },
    ],
    maze: {
      title: "Practice: Go Around the Rock!",
      subtitle:
        "A rock blocks the straight road! Walk 1 step forward, turn left, step up, turn right, and reach the flag.",
      gridSize: 4,
      start: { x: 0, y: 2, dir: 0 },
      goal: { x: 2, y: 1 },
      rocks: ["2,2", "1,0"],
      starterCommands: ["forward", "left"],
      maxSteps: 8,
      hint: "After Forward + Turn Left, Robo-Pip faces UP. Add Forward, then Turn Right, then Forward!",
    },
    predict: {
      prompt:
        "Robo-Pip is facing RIGHT (➤). You run ONLY one 'Turn Left' block. Where is Robo-Pip now?",
      subtext: "Remember the rule: Turn ≠ Move!",
      options: [
        {
          label: "On the same square, now facing UP",
          explanation:
            "Exactly right! Turning changes direction without leaving the square.",
        },
        {
          label: "One square higher up",
          explanation: "Turning alone never moves to another square.",
        },
        {
          label: "Back at the start",
          explanation: "Turning only rotates the robot in place.",
        },
      ],
      correctIndex: 0,
    },
    recall: [
      {
        q: "What happens when Robo-Pip runs 'Turn Right'?",
        choices: [
          "It turns in place and stays on the same square",
          "It jumps two squares forward",
          "It stops the whole program",
        ],
        answer: 0,
      },
      {
        q: "After turning toward the flag, what block moves Robo-Pip onto the next square?",
        choices: ["Turn Left", "Step Forward", "Reset"],
        answer: 1,
      },
      {
        q: "How can you tell which way is left for the robot?",
        choices: [
          "Imagine facing the same direction as the robot's arrow",
          "Always pick the bottom of the screen",
          "Guess randomly",
        ],
        answer: 0,
      },
    ],
  },

  "w01-l03": {
    id: "w01-l03",
    worldId: "w01",
    worldTitle: "World 1: Robot Village",
    orderLabel: "Lesson 3 of 4",
    title: "Fix the Mixed-Up Map (Debugging)",
    estimatedMinutes: 12,
    nextLessonId: "w01-boss",
    story: {
      heading: "Every Programmer Fixes Bugs!",
      paragraphs: [
        "Even the world's best coders at NASA and Google make mistakes in their programs every single day. In coding, a mistake in your instructions is called a bug.",
        "Finding out WHICH step went wrong and fixing it is called debugging. Don't delete everything when something breaks — watch your robot run, spot the exact step that bumped, and fix just that step!",
      ],
      analogyTitle: "Detective Mode",
      analogyText:
        "Imagine a treasure map that says '3 steps east, turn SOUTH, 2 steps' — but turning south walks into a pond! Changing just that one word to NORTH fixes the whole map.",
    },
    concepts: [
      {
        badge: "New Word",
        title: "Bug",
        body: "A small mistake in a program that makes it do something you didn't expect.",
      },
      {
        badge: "Superpower",
        title: "Debugging",
        body: "Running your program, watching carefully where it goes wrong, and fixing that exact step.",
      },
      {
        badge: "Smart Habit",
        title: "Test One Fix at a Time",
        body: "Tap a wrong step to remove it, add the right one, and press Run Robot again!",
      },
    ],
    maze: {
      title: "Debug Challenge: Spot the Wrong Turn!",
      subtitle:
        "Someone already wrote a program below, but it has a BUG! Press Run Robot first to see where it bumps, then fix it.",
      gridSize: 4,
      start: { x: 0, y: 1, dir: 0 },
      goal: { x: 2, y: 2 },
      rocks: ["1,0", "1,2", "3,1"],
      starterCommands: ["forward", "forward", "left", "forward"],
      maxSteps: 8,
      hint: "Step 3 says Turn Left (going UP into the top edge). Remove steps 3 & 4, then add Turn Right + Forward!",
    },
    predict: {
      prompt:
        "Your robot bumps into a rock on Step 4 out of 6. What is the smartest thing a programmer does?",
      subtext: "Think like a Bug Detective!",
      options: [
        {
          label: "Give up because coding is broken",
          explanation: "Bugs happen to every coder — they are clues, not failures!",
        },
        {
          label: "Check Step 3 and Step 4 to see why it turned toward the rock",
          explanation:
            "Yes! Pinpointing the exact step that caused the bump is true debugging.",
        },
        {
          label: "Add 5 more random blocks at the end",
          explanation: "Adding blocks at the end won't fix an earlier bump.",
        },
      ],
      correctIndex: 1,
    },
    recall: [
      {
        q: "What is a 'bug' in programming?",
        choices: [
          "A mistake in your instructions",
          "A real insect on the keyboard",
          "A finished project",
        ],
        answer: 0,
      },
      {
        q: "What does 'debugging' mean?",
        choices: [
          "Finding and fixing mistakes in a program",
          "Turning off the computer",
          "Skipping a lesson",
        ],
        answer: 0,
      },
      {
        q: "What should you do FIRST when a program has a bug?",
        choices: [
          "Run it and watch which exact step goes wrong",
          "Close the browser",
          "Guess without looking",
        ],
        answer: 0,
      },
    ],
  },

  "w01-boss": {
    id: "w01-boss",
    worldId: "w01",
    worldTitle: "World 1: Robot Village",
    orderLabel: "Boss Project",
    title: "Boss: Guide Robo-Pip Home!",
    estimatedMinutes: 15,
    isBoss: true,
    nextLessonId: "w02-l01",
    story: {
      heading: "Bring Robo-Pip Safely Across the Village!",
      paragraphs: [
        "You have learned Instructions, Sequence, Turning, and Debugging! Now it's time for your World 1 Boss Project.",
        "Robo-Pip is at the top-left of the village and needs to weave past three rocks to reach the flag at the bottom-right. Take your time, test often, and debug any bumps!",
      ],
      analogyTitle: "Boss Tip",
      analogyText:
        "Build the first half of the path and press Run Robot to check where you land. Then add the second half!",
    },
    concepts: [
      {
        badge: "Review 1",
        title: "Sequence",
        body: "Every step runs in exact order from 1 to the end.",
      },
      {
        badge: "Review 2",
        title: "Turns",
        body: "Turn in place first, then Step Forward.",
      },
      {
        badge: "Review 3",
        title: "Debug Step by Step",
        body: "Test halfway! You don't have to guess the whole path in one shot.",
      },
    ],
    maze: {
      title: "Boss Maze: Guide Robo-Pip Home",
      subtitle:
        "Navigate from the top-left corner to the flag at the bottom-right without touching any rocks!",
      gridSize: 4,
      start: { x: 0, y: 0, dir: 0 },
      goal: { x: 3, y: 3 },
      rocks: ["2,0", "1,2", "2,2"],
      starterCommands: [],
      maxSteps: 10,
      hint: "Try: Forward, Turn Right, Forward, Turn Left, Forward, Forward, Turn Right, Forward, Forward!",
    },
    predict: {
      prompt:
        "Why is testing halfway through a long path a great strategy for Boss projects?",
      subtext: "Pro programmers do this all the time!",
      options: [
        {
          label: "You can spot and fix tiny mistakes before the program gets long",
          explanation:
            "Exactly! Testing in small pieces makes debugging super easy.",
        },
        {
          label: "It makes the robot run twice as fast",
          explanation: "The robot speed stays the same, but YOU catch bugs faster!",
        },
        {
          label: "You cannot press Run Robot more than once",
          explanation: "You can press Run Robot as many times as you want!",
        },
      ],
      correctIndex: 0,
    },
    recall: [
      {
        q: "Which 3 skills did you combine in World 1?",
        choices: [
          "Sequence, turning, and debugging",
          "Typing speed and passwords",
          "Drawing only",
        ],
        answer: 0,
      },
      {
        q: "If Robo-Pip faces SOUTH (down) and runs 'Turn Left', which way does it face?",
        choices: ["EAST (right)", "WEST (left)", "NORTH (up)"],
        answer: 0,
      },
      {
        q: "Are you allowed to test your code before it is finished?",
        choices: [
          "Yes! Testing early helps catch bugs fast",
          "No, never test early",
          "Only on Fridays",
        ],
        answer: 0,
      },
    ],
  },

  // ================= WORLD 2: LOOP JUNGLE =================
  "w02-l01": {
    id: "w02-l01",
    worldId: "w02",
    worldTitle: "World 2: Loop Jungle",
    orderLabel: "Lesson 1 of 3",
    title: "Spotting Patterns (Why Loops Exist)",
    estimatedMinutes: 12,
    nextLessonId: "w02-l02",
    story: {
      heading: "Welcome to Loop Jungle!",
      paragraphs: [
        "Imagine you have to write 'Step Forward' 50 times in a row. Your fingers would get tired, and it would be super easy to miscount!",
        "Computers LOVE doing the same thing over and over. Instead of repeating the same instruction 50 times, programmers use a Loop: 'Repeat 50 times: Step Forward'.",
      ],
      analogyTitle: "Real-Life Loop: Brushing Teeth or Climbing Stairs",
      analogyText:
        "When you climb 10 stairs, you don't invent 10 different moves. You repeat ONE pattern ('lift foot, step up') 10 times!",
    },
    concepts: [
      {
        badge: "New Word 1",
        title: "Pattern",
        body: "Steps that repeat in the exact same way — like Forward, Forward, Forward.",
      },
      {
        badge: "New Word 2",
        title: "Loop (Repeat)",
        body: "A way to tell the computer: 'Do this small group of steps N times!'",
      },
      {
        badge: "Why It Matters",
        title: "Shorter = Fewer Bugs",
        body: "Writing a loop once is faster, cleaner, and much easier to fix than copy-pasting.",
      },
    ],
    maze: {
      title: "Spot the Staircase Pattern!",
      subtitle:
        "Notice how the path repeats the same mini-pattern: Forward, Turn Right, Forward, Turn Left! Guide Robo-Pip down the jungle stairs.",
      gridSize: 4,
      start: { x: 0, y: 0, dir: 0 },
      goal: { x: 2, y: 2 },
      rocks: ["0,1", "1,2", "2,0"],
      starterCommands: ["forward", "right", "forward", "left"],
      maxSteps: 10,
      hint: "The first 4 steps take you from (0,0) to (1,1) facing right again! Repeat those exact 4 steps one more time!",
    },
    predict: {
      prompt:
        "A robot repeats 'Forward, Turn Right 90°' exactly 4 times. What shape does it walk?",
      subtext: "4 equal sides and 4 right-angle corners!",
      options: [
        {
          label: "A straight line",
          explanation: "It turns 90 degrees each time, so it won't stay straight.",
        },
        {
          label: "A square!",
          explanation: "Yes! 4 equal sides with 4 right turns make a perfect square.",
        },
        {
          label: "A triangle",
          explanation: "A triangle has 3 sides, not 4.",
        },
      ],
      correctIndex: 1,
    },
    recall: [
      {
        q: "Why do programmers use loops?",
        choices: [
          "To repeat a pattern cleanly without writing the same step over and over",
          "To make the program longer",
          "To turn off the screen",
        ],
        answer: 0,
      },
      {
        q: "How many times do you repeat 'Forward + Turn Right 90°' to draw a square?",
        choices: ["2 times", "4 times", "10 times"],
        answer: 1,
      },
      {
        q: "What do you look for BEFORE writing a loop?",
        choices: [
          "A repeating pattern of steps",
          "A random color",
          "A new keyboard",
        ],
        answer: 0,
      },
    ],
  },

  "w02-l02": {
    id: "w02-l02",
    worldId: "w02",
    worldTitle: "World 2: Loop Jungle",
    orderLabel: "Lesson 2 of 3",
    title: "Tile Patterns & Garden Paths",
    estimatedMinutes: 12,
    nextLessonId: "w02-boss",
    story: {
      heading: "Building Patterns Like Multan Blue Tiles!",
      paragraphs: [
        "Have you ever seen the beautiful repeating geometric tiles on buildings in Multan or Lahore? Artists create one small design and repeat it in a loop to cover a whole wall!",
        "In coding, you can draw amazing gardens, stars, and tile patterns by repeating just 2 or 3 simple commands.",
      ],
      analogyTitle: "One Stamp, Many Copies",
      analogyText:
        "A loop is like a rubber stamp: carve the shape once, then stamp it 4, 6, or 12 times!",
    },
    concepts: [
      {
        badge: "Pattern Rule",
        title: "What Goes Inside the Loop?",
        body: "Put ONLY the steps you want repeated inside the loop.",
      },
      {
        badge: "Before & After",
        title: "Outside the Loop",
        body: "Steps before or after a loop happen just ONCE (like picking a pen colour first!).",
      },
    ],
    maze: {
      title: "Practice: Walk Around the Garden",
      subtitle:
        "Guide Robo-Pip along the top edge and down the right side to the mango flag!",
      gridSize: 4,
      start: { x: 0, y: 0, dir: 0 },
      goal: { x: 3, y: 2 },
      rocks: ["1,1", "2,1", "0,2"],
      starterCommands: ["forward", "forward", "forward"],
      maxSteps: 8,
      hint: "You are at the top-right corner! Now add Turn Right, then 2 Step Forwards.",
    },
    predict: {
      prompt:
        "You want to pick the colour Green ONCE, then draw 4 sides of a square. Where should 'Set Colour Green' go?",
      subtext: "Think about what needs to repeat vs. what only happens once.",
      options: [
        {
          label: "Before the loop (runs once)",
          explanation:
            "Great thinking! Setting the colour once before the loop keeps your code neat.",
        },
        {
          label: "After the loop finishes",
          explanation: "If you set the colour after drawing, the square is already drawn!",
        },
        {
          label: "Nowhere",
          explanation: "You still need to tell the computer which colour you want.",
        },
      ],
      correctIndex: 0,
    },
    recall: [
      {
        q: "Which steps belong INSIDE a repeat loop?",
        choices: [
          "The steps that happen over and over in a pattern",
          "Steps you only want to happen once",
          "Nothing at all",
        ],
        answer: 0,
      },
      {
        q: "Where should a one-time setup step (like choosing a starting colour) go?",
        choices: ["Before the loop", "Inside the loop 100 times", "Deleted"],
        answer: 0,
      },
      {
        q: "How is a loop like a rubber stamp?",
        choices: [
          "You design the small pattern once and repeat it cleanly",
          "It uses ink",
          "It only works once",
        ],
        answer: 0,
      },
    ],
  },

  "w02-boss": {
    id: "w02-boss",
    worldId: "w02",
    worldTitle: "World 2: Loop Jungle",
    orderLabel: "Boss Project",
    title: "Boss: Draw a Garden in Playground!",
    estimatedMinutes: 15,
    isBoss: true,
    nextLessonId: "w04-l01",
    story: {
      heading: "Time to Draw With a Real Loop!",
      paragraphs: [
        "You spotted patterns in Loop Jungle — now let's watch Python's `for` loop draw a real square garden bed with our turtle!",
        "Look closely at the starter code in Step 4: `for side in range(4):` means 'Repeat the indented lines 4 times!' You don't have to memorize it yet — just run it, change the number or colour, and print 'Garden ready!' to pass!",
      ],
      analogyTitle: "Indentation = Inside the Loop",
      analogyText:
        "Notice the 4 spaces before `t.forward(70)` and `t.right(90)`. Those spaces tell Python: 'These two lines belong INSIDE the loop!'",
    },
    concepts: [
      {
        badge: "Loop Preview",
        title: "for side in range(4):",
        body: "Repeats the indented lines underneath it 4 times!",
      },
      {
        badge: "Spaces Matter",
        title: "Indentation",
        body: "Lines pushed in by 4 spaces belong inside the loop. Lines back at the left edge run after the loop finishes.",
      },
    ],
    predict: {
      prompt:
        "In Python, what does `for side in range(4):` tell the computer to do?",
      subtext: "Look at the number inside range(...).",
      options: [
        {
          label: "Repeat the indented lines underneath it 4 times",
          explanation: "Spot on! range(4) repeats 4 times.",
        },
        {
          label: "Wait 4 minutes",
          explanation: "range(4) counts repetitions, not minutes.",
        },
        {
          label: "Delete 4 lines of code",
          explanation: "Loops repeat code — they never delete it.",
        },
      ],
      correctIndex: 0,
    },
    pythonTask: {
      filename: "garden_loop.py",
      goal: 'Run the loop to draw a square garden, then make the last line print: Garden ready!',
      starter:
        'import turtle\n\nt = turtle.Turtle()\nfor side in range(4):\n    t.forward(70)\n    t.right(90)\nprint("Almost ready")\n',
      tests: [{ stdin: "", stdout: "Garden ready!\n", hidden: false }],
      hints: [
        'Look at the very last line: print("Almost ready").',
        'Change Almost ready to Garden ready! inside the quotes.',
        'The last line should be: print("Garden ready!")',
      ],
      successMessage:
        "Amazing! You used a real Python loop to draw a garden and printed the message!",
    },
    recall: [
      {
        q: "What does `for side in range(4):` do?",
        choices: [
          "Repeats the indented lines 4 times",
          "Runs only once",
          "Stops Python",
        ],
        answer: 0,
      },
      {
        q: "How does Python know which lines are INSIDE a loop?",
        choices: [
          "They are indented (pushed in with spaces)",
          "They are written in capital letters",
          "They have exclamation marks",
        ],
        answer: 0,
      },
      {
        q: "When does a non-indented line AFTER a loop run?",
        choices: [
          "Once, after the loop finishes all its repeats",
          "Never",
          "Before the loop starts",
        ],
        answer: 0,
      },
    ],
  },

  // ================= WORLD 4: BRIDGE TO PYTHON =================
  "w04-l01": {
    id: "w04-l01",
    worldId: "w04",
    worldTitle: "World 4: Bridge to Python",
    orderLabel: "Lesson 1 of 3",
    title: "Meet print() — Your First Real Python!",
    estimatedMinutes: 12,
    nextLessonId: "w04-l02",
    story: {
      heading: "Cross the Bridge Into Real Python!",
      paragraphs: [
        "Up until now, you guided Pip's robot using visual blocks. Real programmers type instructions in a language called Python — and the very first word every Python coder learns is `print()`!",
        "`print()` does NOT use a paper printer! It tells Python: 'Show this message on the computer screen.'",
      ],
      analogyTitle: "Quotes Are Like Speech Bubbles",
      analogyText:
        'When you write `print("Salam, Pip!")`, the quote marks `" "` work like a comic-book speech bubble. Everything inside the quotes is text for Python to display!',
    },
    concepts: [
      {
        badge: "Command",
        title: "print(...)",
        body: "Always spelled in lowercase `print`, followed by round brackets `(` and `)`.",
      },
      {
        badge: "Text (String)",
        title: 'Quotes " "',
        body: 'Words and sentences must sit inside matching quote marks, like `"Salam!"`.',
      },
      {
        badge: "No Shortcuts",
        title: "Exact Spelling Counts",
        body: "Python is picky! `Print` (capital P) won't work — it must be lowercase `print`.",
      },
    ],
    predict: {
      prompt: 'Which Python line prints `Salam!` on the screen without an error?',
      subtext: "Check lowercase `print`, round brackets `()`, and matching quotes `\" \"`!",
      options: [
        {
          label: 'print("Salam!")',
          isCode: true,
          explanation:
            "Spot on! Lowercase print, matching brackets, and quotes around the text.",
        },
        {
          label: "print(Salam!)",
          isCode: true,
          explanation: "Missing quote marks around the text causes a SyntaxError.",
        },
        {
          label: 'Print("Salam!")',
          isCode: true,
          explanation: "Python expects lowercase `print`, not capital `Print`.",
        },
      ],
      correctIndex: 0,
    },
    pythonTask: {
      filename: "greet_pip.py",
      goal: 'Change the text inside print("...") so Python prints exactly: Salam, Pip!',
      starter: 'print("Hello")\n',
      tests: [{ stdin: "", stdout: "Salam, Pip!\n", hidden: false }],
      hints: [
        'Look at the words inside the quotes: "Hello".',
        'Replace Hello with Salam, Pip! — keep both quote marks "..." around it.',
        'Your line should look like: print("Salam, Pip!")',
      ],
      successMessage:
        "Woohoo! You just wrote real Python and greeted Pip!",
    },
    recall: [
      {
        q: "What does `print()` do in Python?",
        choices: [
          "Shows a message on the screen",
          "Prints on a paper printer",
          "Turns off the robot",
        ],
        answer: 0,
      },
      {
        q: "Why do we put quote marks around \"Salam, Pip!\"?",
        choices: [
          "To tell Python it is text (a string)",
          "Just for decoration",
          "To make it bold",
        ],
        answer: 0,
      },
      {
        q: "Will `Print(\"Hi\")` with a capital P work in Python?",
        choices: [
          "No — Python needs lowercase `print`",
          "Yes, capitals never matter",
          "Only on dark mode",
        ],
        answer: 0,
      },
    ],
  },

  "w04-l02": {
    id: "w04-l02",
    worldId: "w04",
    worldTitle: "World 4: Bridge to Python",
    orderLabel: "Lesson 2 of 3",
    title: "Multiple Lines (Sequence in Python)",
    estimatedMinutes: 12,
    nextLessonId: "w04-boss",
    story: {
      heading: "One Line After Another!",
      paragraphs: [
        "Remember Sequence from World 1? Python follows the exact same rule! It runs Line 1 first, then Line 2, then Line 3.",
        "If you write two `print()` lines, Python prints the first message on line 1, and the second message right underneath it on line 2.",
      ],
      analogyTitle: "Reading a Storybook",
      analogyText:
        "Python reads your code from top to bottom, just like reading lines on a page!",
    },
    concepts: [
      {
        badge: "Top to Bottom",
        title: "Line-by-Line Order",
        body: "Line 1 always runs before Line 2. Swap the lines and the output swaps too!",
      },
      {
        badge: "New Line Each Time",
        title: "Each print() Starts a New Line",
        body: "Calling print() twice produces two separate lines of output.",
      },
    ],
    predict: {
      prompt:
        'What will Python print if Line 1 is `print("First")` and Line 2 is `print("Second")`?',
      subtext: "Remember: top to bottom, one line per print().",
      options: [
        {
          label: "First on line 1, Second on line 2",
          explanation: "Yes! Each print() runs in order and prints on its own line.",
        },
        {
          label: "Second first, then First",
          explanation: "Python always starts at Line 1 and moves downward.",
        },
        {
          label: "Nothing at all",
          explanation: "Both print() statements show their text!",
        },
      ],
      correctIndex: 0,
    },
    pythonTask: {
      filename: "two_lines.py",
      goal: "Print two lines: first line `Hello World`, second line `I love coding!`",
      starter: 'print("Hello World")\n',
      tests: [
        {
          stdin: "",
          stdout: "Hello World\nI love coding!\n",
          hidden: false,
        },
      ],
      hints: [
        "Keep Line 1 as it is — it already prints Hello World!",
        'Press Enter at the end of Line 1 to start Line 2, then add a second print("...").',
        'Line 2 should be: print("I love coding!")',
      ],
      successMessage:
        "Awesome! You printed multiple lines in exact sequence!",
    },
    recall: [
      {
        q: "In what order does Python run lines of code?",
        choices: ["Top to bottom", "Bottom to top", "Random order"],
        answer: 0,
      },
      {
        q: "How many lines of output do 3 `print()` statements create?",
        choices: ["1 line", "3 lines", "0 lines"],
        answer: 1,
      },
      {
        q: "What happens if you swap Line 1 and Line 2?",
        choices: [
          "The printed lines swap order too",
          "Nothing changes",
          "Python deletes Line 1",
        ],
        answer: 0,
      },
    ],
  },

  "w04-boss": {
    id: "w04-boss",
    worldId: "w04",
    worldTitle: "World 4: Bridge to Python",
    orderLabel: "Boss Project",
    title: "Boss: Make an Eid Greeting Card!",
    estimatedMinutes: 15,
    isBoss: true,
    story: {
      heading: "Design a Greeting Card in Python!",
      paragraphs: [
        "You crossed the Bridge to Python! For your Boss Project, fix the tiny bug in Line 2 and finish a 3-line Eid Greeting Card using `print()`.",
        "Watch out for missing quote marks — remember Pip's friendly error helper is always here if you get a SyntaxError!",
      ],
      analogyTitle: "Card Layout",
      analogyText:
        "Line 1: a star border `***`, Line 2: `Eid Mubarak!`, Line 3: a matching star border `***`.",
    },
    concepts: [
      {
        badge: "Boss Skill 1",
        title: "Matching Quotes",
        body: "Every opening quote `\"` needs a closing quote `\"`.",
      },
      {
        badge: "Boss Skill 2",
        title: "Multiple print() Lines",
        body: "Stack 3 print() lines to draw a neat text card!",
      },
    ],
    predict: {
      prompt: 'What is wrong with `print("Eid Mubarak!)`?',
      subtext: "Look closely at the end of the text before `)`.",
      options: [
        {
          label: 'It is missing the closing quote mark `"` before `)`',
          explanation:
            "Sharp eyes! Every opening quote needs a matching closing quote.",
        },
        {
          label: "Exclamation marks are banned in Python",
          explanation: "Exclamation marks work fine inside quotes!",
        },
        {
          label: "Nothing is wrong",
          explanation: "Without the closing quote, Python raises a SyntaxError.",
        },
      ],
      correctIndex: 0,
    },
    pythonTask: {
      filename: "eid_card.py",
      goal: "Fix the missing quote on Line 2 and add Line 3 so the card prints:\n***\nEid Mubarak!\n***",
      starter: 'print("***")\nprint("Eid Mubarak!)\n',
      tests: [
        {
          stdin: "",
          stdout: "***\nEid Mubarak!\n***\n",
          hidden: false,
        },
      ],
      hints: [
        'Line 2 is missing a closing quote mark `"` right after `!`.',
        'After fixing Line 2 to `print("Eid Mubarak!")`, add a 3rd line.',
        'Line 3 should be `print("***")` to match Line 1!',
      ],
      successMessage:
        "Eid Mubarak! You debugged the quote error and finished the World 4 Boss Project!",
    },
    recall: [
      {
        q: "What kind of error happens when you forget a closing quote mark?",
        choices: ["SyntaxError", "ZeroDivisionError", "No error"],
        answer: 0,
      },
      {
        q: "How many `print()` lines did your Eid card use?",
        choices: ["3 lines", "1 line", "10 lines"],
        answer: 0,
      },
      {
        q: "What should you check when Pip shows a SyntaxError?",
        choices: [
          "Brackets, quotes, and colons (including the line just above)",
          "Your Wi-Fi password",
          "The dark theme toggle",
        ],
        answer: 0,
      },
    ],
  },
};

export const LESSON_SEQUENCE: string[] = CURRICULUM_WORLDS.flatMap(
  (w) => w.lessonIds,
);

/**
 * Fresh accounts start with ZERO completed lessons and ZERO stars.
 * Only w01-l01 is unlocked initially; completing lesson N unlocks lesson N+1.
 */
export const INITIAL_COMPLETED_LESSONS: Record<string, 1 | 2 | 3> = {};

export function isLessonUnlocked(
  lessonId: string,
  completed: Record<string, number>,
): boolean {
  const idx = LESSON_SEQUENCE.indexOf(lessonId);
  if (idx === -1) return false;
  if (idx === 0) return true; // First lesson (w01-l01) is always unlocked
  if ((completed[lessonId] ?? 0) > 0) return true; // Previously solved lessons are always replayable
  const prevId = LESSON_SEQUENCE[idx - 1];
  return (completed[prevId] ?? 0) > 0;
}

