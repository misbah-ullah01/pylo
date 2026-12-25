import type { LessonData } from "../curriculumTypes";

export const EARLY_WORLD_LESSONS: LessonData[] = [
  // ================= WORLD 1: ROBOT VILLAGE (4 lessons) =================
  {
    id: "w01-l01",
    worldId: "w01",
    worldNumber: 1,
    worldTitle: "World 1: Robot Village",
    orderLabel: "Lesson 1 of 4",
    title: "What Is a Program?",
    concept: "sequence",
    estimatedMinutes: 15,
    nextLessonId: "w01-l02",
    gameEngineTag: "Crystal Ball & Robot Grid",
    hook: "Robo-Pip only follows exact instructions in order, one step at a time. Today you will predict where a short robot program stops before running it!",
    exampleCode: `steps = 3
print("Robo-Pip starts at square 0")
print("Moving forward", steps, "squares...")
print("Arrived at square", steps)`,
    predict: {
      prompt: "Robo-Pip starts at square (0, 1) facing East. If you run Forward, Forward, Forward — where will Robo-Pip stop?",
      options: [
        { label: "Square (3, 1)", explanation: "Correct! Starting at x = 0 and stepping East 3 times lands on x = 3, y = 1." },
        { label: "Square (2, 1)", explanation: "Close! Each Forward moves 1 square: 0 -> 1 -> 2 -> 3." },
        { label: "Square (0, 4)", explanation: "Robo-Pip is facing East (right), not South (down), so the x number increases." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: [
        "pos = 0",
        "pos = pos + 1  # Step 1",
        "pos = pos + 1  # Step 2",
        "pos = pos + 1  # Step 3",
        "print(pos)",
      ],
      frames: [
        { line: 1, variables: { pos: "0" }, note: "Robo-Pip starts at square 0." },
        { line: 2, variables: { pos: "1" }, note: "First Forward moves from 0 to 1." },
        { line: 3, variables: { pos: "2" }, note: "Second Forward moves from 1 to 2." },
        { line: 4, variables: { pos: "3" }, note: "Third Forward moves from 2 to 3." },
        { line: 5, variables: { pos: "3" }, note: "Prints the final square: 3.", output: "3" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "Why does the order of instructions matter to a computer?",
        options: [
          { label: "Computers run instructions strictly from top to bottom", explanation: "Yes! Computers do not guess what you meant — they execute each line in order." },
          { label: "Computers pick whichever instruction looks fastest", explanation: "Computers never reorder your steps on their own; they follow your sequence strictly." },
          { label: "Order only matters in Python, not in blocks", explanation: "Sequence matters in both block programs and Python programs." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Warm-up Check: If Robo-Pip is at square 1 and takes 2 steps Forward, which square is it on?",
        options: [
          { label: "Square 3", explanation: "Right! 1 + 2 = 3." },
          { label: "Square 2", explanation: "1 step lands on 2; 2 steps land on 3." },
          { label: "Square 4", explanation: "That would take 3 steps from square 1." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Warm-up Check: What happens if you give Robo-Pip zero instructions?",
        options: [
          { label: "It stays still on its starting square", explanation: "Exactly! A robot only moves when told." },
          { label: "It walks to the flag automatically", explanation: "Robots cannot reach a goal without instructions." },
          { label: "It turns in circles", explanation: "Without a Turn instruction, its direction never changes." },
        ],
        correctIndex: 0,
      },
    ],
    maze: {
      title: "Robot Village: Straight Path to the Flag",
      subtitle: "Guide Robo-Pip straight across the bridge to the flag!",
      gridSize: 4,
      start: { x: 0, y: 1, dir: 0 },
      goal: { x: 3, y: 1 },
      rocks: ["1,0", "2,2"],
      starterCommands: ["forward"],
      maxSteps: 6,
      allowRepeat: false,
      hint: "Count the empty squares between Robo-Pip and the flag.",
    },
    modifyTasks: [
      {
        title: "Modify 1: Walk 4 Steps",
        instruction: "Change steps so the program prints Arrived at square 4.",
        starterCode: `steps = 3\nprint("Arrived at square", steps)`,
        tests: [{ stdin: "", stdout: "Arrived at square 4\n", hidden: false }],
      },
      {
        title: "Modify 2: Add a Second Move",
        instruction: "Add 2 more to steps before printing so it prints Arrived at square 5.",
        starterCode: `steps = 3\n# Add 2 to steps below\nprint("Arrived at square", steps)`,
        tests: [{ stdin: "", stdout: "Arrived at square 5\n", hidden: false }],
      },
    ],
    makeTask: {
      goal: "Write a 2-line Python sequence that prints Ready! on the first line and Go Robo-Pip! on the second line.",
      starterCode: `# Print two lines in order\n`,
      tests: [{ stdin: "", stdout: "Ready!\nGo Robo-Pip!\n", hidden: false }],
      explainPrompt: "In one short sentence, explain why Ready! printed before Go Robo-Pip!.",
    },
    botCheck: {
      request: "Tell Robo-Pip to say Step 1 then Step 2 in order.",
      botCode: `print("Step 2")\nprint("Step 1")`,
      correctVerdict: "fix",
      reasons: [
        "The two print lines are in the wrong order, so Step 2 prints first.",
        "The quotes around Step 1 are broken.",
        "Python cannot print numbers inside quotes.",
      ],
      correctReasonIndex: 0,
      explanation: "Computers run top to bottom, so Step 1 must come on line 1!",
      fixedCode: `print("Step 1")\nprint("Step 2")`,
    },
    hints: [
      "Which direction is Robo-Pip facing, and how many squares away is the goal?",
      "Look at line 1 of the starter code where steps is set.",
      "Try print(\"Ready!\") on line 1 and print(\"Go Robo-Pip!\") on line 2.",
    ],
  },

  {
    id: "w01-l02",
    worldId: "w01",
    worldNumber: 1,
    worldTitle: "World 1: Robot Village",
    orderLabel: "Lesson 2 of 4",
    title: "Turning Corners",
    concept: "turns",
    estimatedMinutes: 15,
    nextLessonId: "w01-l03",
    gameEngineTag: "Crystal Ball & Corner Maze",
    hook: "Turning Left or Right rotates Robo-Pip in place without stepping forward. Let us predict a corner turn before building our own path around the village fountain!",
    exampleCode: `direction = "East"
print("Facing:", direction)
direction = "South"
print("After Turn Right, facing:", direction)`,
    predict: {
      prompt: "Robo-Pip faces East on square (1, 0). It runs Turn Right, Forward, Forward. Does Turn Right move it to a new square?",
      options: [
        { label: "No, Turn Right only faces South; then 2 Forwards land on (1, 2)", explanation: "Spot on! Turning changes direction on the same square." },
        { label: "Yes, Turn Right moves 1 square right and turns", explanation: "Turning never moves the robot forward — you need a Forward block after turning." },
        { label: "Turn Right makes it face North", explanation: "From East, turning right (clockwise) points South." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: [
        'facing = "East"',
        'facing = "South"  # Turn Right',
        "y = 0",
        "y = y + 2  # Forward twice",
        "print(facing, y)",
      ],
      frames: [
        { line: 1, variables: { facing: '"East"' }, note: "Starts facing East." },
        { line: 2, variables: { facing: '"South"' }, note: "Turn Right rotates clockwise to South." },
        { line: 3, variables: { facing: '"South"', y: "0" }, note: "Still on row 0 after turning." },
        { line: 4, variables: { facing: '"South"', y: "2" }, note: "Two Forward steps move down to row 2." },
        { line: 5, variables: { facing: '"South"', y: "2" }, note: "Prints South 2.", output: "South 2" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "If Robo-Pip faces East and runs Turn Left twice, which way is it facing?",
        options: [
          { label: "West (the opposite direction)", explanation: "Yes! East -> North -> West (180 degrees)." },
          { label: "North", explanation: "One Turn Left faces North; a second Turn Left faces West." },
          { label: "East again", explanation: "Returning to East takes 4 turns in the same direction." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (Lesson 1): In what order does a computer run instructions?",
        options: [
          { label: "One by one from top to bottom", explanation: "Correct! Top to bottom is called sequence." },
          { label: "Bottom to top", explanation: "Programs start at the top line and move down." },
          { label: "Randomly", explanation: "Computers always follow your exact sequence." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (Lesson 1): If a program prints A on line 1 and B on line 2, what appears first?",
        options: [
          { label: "A", explanation: "Yes! Line 1 runs before line 2." },
          { label: "B", explanation: "Line 2 runs after line 1." },
          { label: "Both on the same line", explanation: "Each print starts a new line by default." },
        ],
        correctIndex: 0,
      },
    ],
    // Unique puzzle (NOT the home page puzzle — fixes B14!)
    maze: {
      title: "Around the Village Fountain",
      subtitle: "Plan your turns carefully so Robo-Pip goes around the rocks to the flag.",
      gridSize: 4,
      start: { x: 0, y: 0, dir: 0 },
      goal: { x: 2, y: 2 },
      rocks: ["1,1", "2,0", "0,2"],
      starterCommands: [],
      maxSteps: 10,
      allowRepeat: false,
      hint: "Does Robo-Pip need to go East first or South first? Check which squares have rocks.",
    },
    modifyTasks: [
      {
        title: "Modify 1: Turn Left Instead",
        instruction: "Change the second direction to North so it prints Facing North.",
        starterCode: `direction = "South"\nprint("Facing", direction)`,
        tests: [{ stdin: "", stdout: "Facing North\n", hidden: false }],
      },
      {
        title: "Modify 2: Print Two Turns",
        instruction: "Print Turn Right on line 1 and Step Forward on line 2.",
        starterCode: `print("Turn Right")\n# Add the second line below`,
        tests: [{ stdin: "", stdout: "Turn Right\nStep Forward\n", hidden: false }],
      },
    ],
    makeTask: {
      goal: "Write a 3-line Python route log that prints Forward, then Turn Right, then Forward.",
      starterCode: `# Print the 3-step corner route\n`,
      tests: [{ stdin: "", stdout: "Forward\nTurn Right\nForward\n", hidden: false }],
      explainPrompt: "Explain why a Turn block alone does not move Robo-Pip to the next square.",
    },
    botCheck: {
      request: "Give a clear instruction so a robot reaches the door 3 steps ahead.",
      botCode: `print("Go over there somewhere")`,
      correctVerdict: "reject",
      reasons: [
        "The instruction is vague — a robot needs exact steps like Forward 3 times.",
        "The word Go is forbidden in Python.",
        "print cannot hold more than two words.",
      ],
      correctReasonIndex: 0,
      explanation: "Vibe coding Level 1: vague words confuse helpers. Always give exact steps!",
      fixedCode: `print("Forward 3 steps")`,
    },
    hints: [
      "Which direction does Robo-Pip face after turning right from East?",
      "Check the rocks on the 4x4 grid before adding your steps.",
      "Each print() outputs one line: print(\"Forward\")",
    ],
  },

  {
    id: "w01-l03",
    worldId: "w01",
    worldNumber: 1,
    worldTitle: "World 1: Robot Village",
    orderLabel: "Lesson 3 of 4",
    title: "Spot the Rock (Debugging)",
    concept: "debugging",
    estimatedMinutes: 15,
    nextLessonId: "w01-boss",
    gameEngineTag: "Bug Bazaar & In-Place Editor",
    hook: "A bug is a mistake in a program. This robot program REALLY bumps into a rock! Predict which step crashes, then remove and replace that step in place.",
    exampleCode: `step1 = "Forward"
step2 = "Turn Right"
step3 = "Forward"
print(step1, "->", step2, "->", step3)`,
    predict: {
      prompt: "Robo-Pip starts at (0, 1) facing East. There is a rock at (2, 1). Its starter program is: Forward, Forward, Turn Right, Forward. Which step hits the rock?",
      options: [
        { label: "Step 2 (the second Forward)", explanation: "Yes! Step 1 lands on (1, 1), and Step 2 walks straight into the rock at (2, 1)." },
        { label: "Step 1 (the first Forward)", explanation: "Square (1, 1) is empty, so Step 1 is safe." },
        { label: "Step 4 (the last Forward)", explanation: "Robo-Pip crashes on Step 2 before it ever reaches Step 4." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: [
        "x = 0",
        "x = x + 1  # (1, 1) safe",
        "x = x + 1  # (2, 1) ROCK!",
        'print("Bonk at", x)',
      ],
      frames: [
        { line: 1, variables: { x: "0" }, note: "Starts at x = 0." },
        { line: 2, variables: { x: "1" }, note: "Step 1 moves to (1, 1) — safe!" },
        { line: 3, variables: { x: "2" }, note: "Step 2 tries to enter (2, 1) where the rock sits!" },
        { line: 4, variables: { x: "2" }, note: "Crash! That is the exact bug to fix.", output: "Bonk at 2" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "When you remove a buggy step in the middle of a program, where should the replacement step go?",
        options: [
          { label: "Right in the gap where the wrong step was", explanation: "Correct! Putting it at the end would still crash earlier." },
          { label: "Always at the very end", explanation: "Adding at the end leaves the earlier bug unfixed." },
          { label: "Delete the entire program every time", explanation: "Good debuggers fix the one faulty step instead of throwing away working code." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (Lesson 2): Robo-Pip faces South and runs Turn Left. Which way does it face now?",
        options: [
          { label: "East", explanation: "Yes! Turning left (counter-clockwise) from South faces East." },
          { label: "West", explanation: "Turn Right from South faces West." },
          { label: "North", explanation: "North is behind South (2 turns away)." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (Lesson 1): What is a program?",
        options: [
          { label: "An ordered list of exact instructions for a computer", explanation: "Spot on!" },
          { label: "A random list of words", explanation: "A program must be ordered and exact." },
          { label: "Only code written in Python", explanation: "Block sequences are real programs too!" },
        ],
        correctIndex: 0,
      },
    ],
    // Real rock bump on Step 2 (fixes B4 & tests B5 in-place insert!)
    maze: {
      title: "Bug Bazaar: Fix the Rock Collision",
      subtitle: "Run it first to see the bump on Step 2, then remove Step 2 and insert the fix right in place!",
      gridSize: 4,
      start: { x: 0, y: 1, dir: 0 },
      goal: { x: 2, y: 2 },
      rocks: ["2,1", "0,2"],
      starterCommands: ["forward", "forward", "right", "forward"],
      maxSteps: 8,
      allowRepeat: false,
      hint: "Run the starter code to watch Step 2 hit the rock at (2, 1). Remove Step 2, then insert Turn Right, Forward, Turn Left, Forward right there!",
    },
    modifyTasks: [
      {
        title: "Modify 1: Fix the Buggy Output",
        instruction: "Fix the typo so the program prints Path clear!",
        starterCode: `print("Pth clear!")`,
        tests: [{ stdin: "", stdout: "Path clear!\n", hidden: false }],
      },
      {
        title: "Modify 2: Fix the Step Order",
        instruction: "Swap the lines so Turn Right happens before Forward.",
        starterCode: `print("Forward")\nprint("Turn Right")`,
        tests: [{ stdin: "", stdout: "Turn Right\nForward\n", hidden: false }],
      },
    ],
    makeTask: {
      goal: "Write a 2-line debug report that prints Bug found on line 2 and Bug fixed!.",
      starterCode: `# Print your 2-line debug report\n`,
      tests: [{ stdin: "", stdout: "Bug found on line 2\nBug fixed!\n", hidden: false }],
      explainPrompt: "Explain what debugging means in your own words.",
    },
    botCheck: {
      request: "Fix the robot program so it turns before stepping past a rock.",
      botCode: `print("Forward")\nprint("Forward")\nprint("Turn Right")`,
      correctVerdict: "fix",
      reasons: [
        "The bot put Turn Right at the end instead of before the second Forward.",
        "The bot used print instead of say.",
        "The bot wrote too few spaces.",
      ],
      correctReasonIndex: 0,
      explanation: "Placing the fix at the end leaves the collision earlier in the sequence!",
      fixedCode: `print("Forward")\nprint("Turn Right")\nprint("Forward")`,
    },
    hints: [
      "Which square holds the rock directly in front of Robo-Pip?",
      "Remove Step 2 — notice the blue cursor stays right at Step 2 so your next block inserts in the gap!",
      "After Forward to (1,1), turn South, step to (1,2), turn East, and step to (2,2).",
    ],
  },

  {
    id: "w01-boss",
    worldId: "w01",
    worldNumber: 1,
    worldTitle: "World 1: Robot Village",
    orderLabel: "Boss Project (4 of 4)",
    title: "Boss: Guide Robo-Pip Home",
    concept: "sequence",
    estimatedMinutes: 18,
    isBoss: true,
    nextLessonId: "w02-l01",
    gameEngineTag: "6x6 Village Boss Board",
    hook: "World 1 Boss! Guide Robo-Pip across a larger 6x6 village map full of rocks to reach home. Finishing this boss unlocks World 2: Loop Jungle!",
    exampleCode: `world = 1
status = "Boss Challenge"
print("World", world, "-", status)`,
    predict: {
      prompt: "On a 6x6 board, Robo-Pip starts at (0, 0) facing East and walks Forward 3 times, Turn Right, Forward 2 times. Where does it land?",
      options: [
        { label: "(3, 2)", explanation: "Yes! East 3 takes x from 0 to 3; South 2 takes y from 0 to 2." },
        { label: "(2, 3)", explanation: "East changes x (3) and South changes y (2), so (3, 2)." },
        { label: "(3, 0)", explanation: "Don't forget the 2 steps South after Turn Right!" },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ["x = 0", "y = 0", "x = x + 3", "y = y + 2", "print(x, y)"],
      frames: [
        { line: 1, variables: { x: "0" }, note: "Starts at column 0." },
        { line: 2, variables: { x: "0", y: "0" }, note: "Starts at row 0." },
        { line: 3, variables: { x: "3", y: "0" }, note: "3 steps East -> x becomes 3." },
        { line: 4, variables: { x: "3", y: "2" }, note: "2 steps South -> y becomes 2." },
        { line: 5, variables: { x: "3", y: "2" }, note: "Lands on (3, 2).", output: "3 2" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "What is the best strategy when solving a big 6x6 maze?",
        options: [
          { label: "Plan one hallway at a time, run, and debug any wrong turn", explanation: "Yes! Testing small pieces beats guessing 15 steps at once." },
          { label: "Click random buttons until it works", explanation: "Planning and testing step-by-step is faster and builds real coding skill." },
          { label: "Avoid turning completely", explanation: "Rocks block straight paths, so turns are required." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (Lesson 3): What should you do first when a program has a bug?",
        options: [
          { label: "Run it and observe the exact step where it goes wrong", explanation: "Exactly! Finding the exact faulty step makes fixing it easy." },
          { label: "Close the browser", explanation: "Bugs are normal — every programmer debugs!" },
          { label: "Ignore the error", explanation: "Ignoring bugs keeps the program broken." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (Lesson 2): How many 90-degree right turns bring Robo-Pip back to its original direction?",
        options: [
          { label: "4 turns", explanation: "Correct! 4 × 90° = 360° full circle." },
          { label: "2 turns", explanation: "2 turns face the opposite way (180°)." },
          { label: "3 turns", explanation: "3 right turns equal 1 left turn (270°)." },
        ],
        correctIndex: 0,
      },
    ],
    // 6x6 Boss board per Section 4!
    maze: {
      title: "World 1 Boss: 6x6 Village Map",
      subtitle: "Navigate around the village rocks to bring Robo-Pip home to the flag!",
      gridSize: 6,
      start: { x: 0, y: 0, dir: 0 },
      goal: { x: 4, y: 3 },
      rocks: ["3,0", "1,1", "2,2", "3,2", "4,1", "2,4"],
      starterCommands: [],
      maxSteps: 14,
      allowRepeat: false,
      hint: "Try heading East 2 steps, then turning South to weave around the rock at (3, 0).",
    },
    modifyTasks: [
      {
        title: "Modify 1: Update Boss Banner",
        instruction: "Change status so it prints World 1 - Complete!",
        starterCode: `world = 1\nstatus = "In Progress"\nprint("World", world, "-", status)`,
        tests: [{ stdin: "", stdout: "World 1 - Complete!\n", hidden: false }],
      },
      {
        title: "Modify 2: Count Your Steps",
        instruction: "Set total_steps to 9 and print Home in 9 steps!",
        starterCode: `total_steps = 0\nprint("Home in", total_steps, "steps!")`,
        tests: [{ stdin: "", stdout: "Home in 9 steps!\n", hidden: false }],
      },
    ],
    makeTask: {
      goal: "Write a 2-line victory message that prints Robo-Pip is home! and Unlocked World 2!.",
      starterCode: `# Print your World 1 Boss victory message\n`,
      tests: [{ stdin: "", stdout: "Robo-Pip is home!\nUnlocked World 2!\n", hidden: false }],
      explainPrompt: "Explain one way you debugged or planned your route on the 6x6 board.",
    },
    botCheck: {
      request: "Print Robo-Pip is home! once.",
      botCode: `print("Robo-Pip is home!")\nprint("Robo-Pip is home!")`,
      correctVerdict: "fix",
      reasons: [
        "The bot printed the message twice instead of once.",
        "The exclamation mark causes an error.",
        "Python needs a loop to print text.",
      ],
      correctReasonIndex: 0,
      explanation: "Always check the output count against the request!",
      fixedCode: `print("Robo-Pip is home!")`,
    },
    hints: [
      "Trace the open squares from (0,0) -> (2,0) -> (2,1) -> (3,1) -> (3,3) -> (4,3).",
      "Test your first 4 blocks before adding the rest!",
      "In Make, use two print() lines with exact capitalization.",
    ],
  },

  // ================= WORLD 2: LOOP JUNGLE (5 lessons — Blocks + Repeat!) =================
  {
    id: "w02-l01",
    worldId: "w02",
    worldNumber: 2,
    worldTitle: "World 2: Loop Jungle",
    orderLabel: "Lesson 1 of 5",
    title: "Spot the Pattern",
    concept: "pattern",
    estimatedMinutes: 15,
    nextLessonId: "w02-l02",
    gameEngineTag: "Pattern Spotter & Loop Mirror",
    hook: "Before using loops, great coders spot repeating patterns. Look at a staircase path: Forward, Turn Right, Forward, Turn Left — repeated 3 times!",
    exampleCode: `for step in range(3):
    print("Forward, Turn")`,
    predict: {
      prompt: "How many lines will this Python program print?",
      options: [
        { label: "3 lines of Forward, Turn", explanation: "Yes! range(3) repeats the indented line 3 times." },
        { label: "1 line", explanation: "The for loop repeats everything indented underneath it." },
        { label: "4 lines", explanation: "range(3) counts 0, 1, 2 — which is exactly 3 times." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ["for step in range(3):", '    print("Water plant")'],
      frames: [
        { line: 1, variables: { step: "0" }, note: "Loop starts: pass 1 of 3 (step = 0)." },
        { line: 2, variables: { step: "0" }, note: "Waters plant #1.", output: "Water plant" },
        { line: 1, variables: { step: "1" }, note: "Loop repeats: pass 2 of 3 (step = 1)." },
        { line: 2, variables: { step: "1" }, note: "Waters plant #2.", output: "Water plant" },
        { line: 1, variables: { step: "2" }, note: "Loop repeats: pass 3 of 3 (step = 2)." },
        { line: 2, variables: { step: "2" }, note: "Waters plant #3 and finishes!", output: "Water plant" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "What is the repeating pattern in: Forward, Forward, Right, Forward, Forward, Right?",
        options: [
          { label: "Forward, Forward, Right (repeated 2 times)", explanation: "Spot on! Spotting the chunk lets you shrink the code." },
          { label: "Only Forward", explanation: "The Turn Right is part of the repeating chunk too." },
          { label: "There is no pattern", explanation: "Look closely — the first 3 steps and last 3 steps are identical!" },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (World 1): What happens if you put a Turn block after a Forward into a rock?",
        options: [
          { label: "The robot crashes into the rock before turning", explanation: "Yes! Sequence runs top to bottom." },
          { label: "The robot turns first automatically", explanation: "Robots never reorder your blocks." },
          { label: "The rock disappears", explanation: "Rocks always block movement." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (World 1): What is debugging?",
        options: [
          { label: "Finding and fixing mistakes in a program", explanation: "Correct!" },
          { label: "Deleting your account", explanation: "Debugging fixes code mistakes." },
          { label: "Typing as fast as possible", explanation: "Careful testing beats fast typing." },
        ],
        correctIndex: 0,
      },
    ],
    maze: {
      title: "Loop Jungle: Spot the Straight Pattern",
      subtitle: "Use the Repeat Block to reach the flag in fewer blocks!",
      gridSize: 5,
      start: { x: 0, y: 2, dir: 0 },
      goal: { x: 4, y: 2 },
      rocks: ["2,1", "2,3"],
      starterCommands: [],
      maxSteps: 6,
      allowRepeat: true,
      requireRepeat: true,
      maxBlocksToPass: 3,
      hint: "Add one Repeat Block, set it to 4x, and keep Forward inside it!",
    },
    modifyTasks: [
      {
        title: "Modify 1: Repeat 5 Times",
        instruction: "Change range(3) so Step prints 5 times.",
        starterCode: `for i in range(3):\n    print("Step")`,
        tests: [{ stdin: "", stdout: "Step\nStep\nStep\nStep\nStep\n", hidden: false }],
        methodCheck: { mustUseAst: ["for"] },
      },
      {
        title: "Modify 2: Change the Repeated Word",
        instruction: "Print Jungle! 4 times using a for loop.",
        starterCode: `for i in range(3):\n    print("Step")`,
        tests: [{ stdin: "", stdout: "Jungle!\nJungle!\nJungle!\nJungle!\n", hidden: false }],
        methodCheck: { mustUseAst: ["for"] },
      },
    ],
    makeTask: {
      goal: "Use a for loop to print Water plant 3 times.",
      starterCode: `# Use a for loop below\n`,
      tests: [{ stdin: "", stdout: "Water plant\nWater plant\nWater plant\n", hidden: false }],
      methodCheck: { mustUseAst: ["for"] },
      explainPrompt: "Explain what the number inside range(3) tells Python to do.",
    },
    botCheck: {
      request: "Print Hello 4 times using a loop.",
      botCode: `for i in range(3):\n    print("Hello")`,
      correctVerdict: "fix",
      reasons: [
        "The bot used range(3), which only prints 3 times instead of 4.",
        "The variable i is not allowed in loops.",
        "print should not be indented.",
      ],
      correctReasonIndex: 0,
      explanation: "Always check the repeat count! range(4) prints 4 times.",
      fixedCode: `for i in range(4):\n    print("Hello")`,
    },
    hints: [
      "How many squares away is the flag?",
      "Use the green Repeat Block button and choose 4x.",
      "In Python: for i in range(3): followed by an indented print(...).",
    ],
  },

  {
    id: "w02-l02",
    worldId: "w02",
    worldNumber: 2,
    worldTitle: "World 2: Loop Jungle",
    orderLabel: "Lesson 2 of 5",
    title: "The Repeat Block",
    concept: "repeat",
    estimatedMinutes: 15,
    nextLessonId: "w02-l03",
    gameEngineTag: "Loop Packer & Repeat Block",
    hook: "Pip must water 4 plants in a row. Writing Forward 4 times is boring! A Repeat block packs repeated steps into one neat loop.",
    exampleCode: `for i in range(4):
    print("Watering plant", i + 1)`,
    predict: {
      prompt: "Robo-Pip starts at (0, 2) facing East. Program: Repeat 3x: Forward. Where will Robo-Pip stop?",
      options: [
        { label: "Square (3, 2)", explanation: "Yes! Repeat 3x runs Forward 3 times: 0 -> 1 -> 2 -> 3." },
        { label: "Square (4, 2)", explanation: "Repeat 3x runs 3 times, not 4." },
        { label: "Square (1, 2)", explanation: "The loop runs the block inside 3 full times." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ["for i in range(3):", '    print("Forward")', 'print("Done!")'],
      frames: [
        { line: 1, variables: { i: "0" }, note: "Pass 1 of 3." },
        { line: 2, variables: { i: "0" }, note: "Runs Forward (1).", output: "Forward" },
        { line: 1, variables: { i: "1" }, note: "Pass 2 of 3." },
        { line: 2, variables: { i: "1" }, note: "Runs Forward (2).", output: "Forward" },
        { line: 1, variables: { i: "2" }, note: "Pass 3 of 3." },
        { line: 2, variables: { i: "2" }, note: "Runs Forward (3).", output: "Forward" },
        { line: 3, variables: { i: "2" }, note: "Loop finished — runs Done! once.", output: "Done!" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "What happens if you change Repeat 3x to Repeat 0x?",
        options: [
          { label: "The blocks inside do not run at all", explanation: "Correct! Repeating 0 times skips the body completely." },
          { label: "It runs forever", explanation: "Zero repetitions stops immediately." },
          { label: "It runs once", explanation: "Running once requires Repeat 1x." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W2-L1): Why do programmers use loops instead of copy-pasting?",
        options: [
          { label: "Loops are shorter, cleaner, and easier to change", explanation: "Yes! Changing one number updates every repeat." },
          { label: "Copy-pasting is illegal", explanation: "Loops are simply much cleaner and less error-prone." },
          { label: "Computers refuse to run 5 lines", explanation: "Computers can run millions of lines, but loops keep code tidy." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W1-L2): Does Turn Right change the robot's square?",
        options: [
          { label: "No, only its facing direction", explanation: "Right! You need Forward to move." },
          { label: "Yes, it jumps diagonally", explanation: "Turns always rotate in place." },
          { label: "Yes, it moves backward", explanation: "Turns never move backward." },
        ],
        correctIndex: 0,
      },
    ],
    maze: {
      title: "Loop Packer: Water the Square Path",
      subtitle: "Reach the flag 5 squares away using a Repeat block in 3 blocks or fewer!",
      gridSize: 6,
      start: { x: 0, y: 2, dir: 0 },
      goal: { x: 5, y: 2 },
      rocks: ["2,1", "3,3"],
      starterCommands: [{ kind: "repeat", times: 3, body: ["forward"] }],
      maxSteps: 6,
      allowRepeat: true,
      requireRepeat: true,
      maxBlocksToPass: 3,
      hint: "Look at the dropdown inside the Repeat Block — change 3x to 5x!",
    },
    modifyTasks: [
      {
        title: "Modify 1: Reach Square 5",
        instruction: "Change the loop so it prints Forward 5 times.",
        starterCode: `for i in range(3):\n    print("Forward")`,
        tests: [{ stdin: "", stdout: "Forward\nForward\nForward\nForward\nForward\n", hidden: false }],
        methodCheck: { mustUseAst: ["for"] },
      },
      {
        title: "Modify 2: Add a Finish Line After the Loop",
        instruction: "Keep the 3 repeats and print Done! once after the loop (not indented).",
        starterCode: `for i in range(3):\n    print("Forward")\n# Print Done! once after the loop`,
        tests: [{ stdin: "", stdout: "Forward\nForward\nForward\nDone!\n", hidden: false }],
        methodCheck: { mustUseAst: ["for"] },
      },
    ],
    makeTask: {
      goal: "Write a loop that prints Plant watered! 4 times, then prints All done! once at the end.",
      starterCode: `# Use a for loop + one final print\n`,
      tests: [
        {
          stdin: "",
          stdout: "Plant watered!\nPlant watered!\nPlant watered!\nPlant watered!\nAll done!\n",
          hidden: false,
        },
      ],
      methodCheck: { mustUseAst: ["for"] },
      explainPrompt: "Explain why All done! should NOT be indented inside the loop.",
    },
    botCheck: {
      request: "Walk around all 4 sides of a square.",
      botCode: `for side in range(3):\n    print("Forward 50")\n    print("Turn Right 90")`,
      correctVerdict: "fix",
      reasons: [
        "A square has 4 sides, so range(3) stops one side too early.",
        "Turn Right 90 should be Turn Right 45.",
        "A loop can only hold one line inside it.",
      ],
      correctReasonIndex: 0,
      explanation: "Changing range(3) to range(4) completes all 4 sides of the square!",
      fixedCode: `for side in range(4):\n    print("Forward 50")\n    print("Turn Right 90")`,
    },
    hints: [
      "Count how many times the block must repeat to reach x = 5.",
      "Lines inside a Python for loop are indented by 4 spaces; lines after it are not.",
      "for i in range(4):\\n    print(\"Plant watered!\")\\nprint(\"All done!\")",
    ],
  },

  {
    id: "w02-l03",
    worldId: "w02",
    worldNumber: 2,
    worldTitle: "World 2: Loop Jungle",
    orderLabel: "Lesson 3 of 5",
    title: "Inside or Outside the Loop?",
    concept: "loop-scope",
    estimatedMinutes: 15,
    nextLessonId: "w02-l04",
    gameEngineTag: "Step-Through Scope Lab",
    hook: "One tiny space changes everything! Putting a step INSIDE a loop repeats it every round; putting it OUTSIDE runs it only once.",
    exampleCode: `for i in range(3):
    print("Clap!")
print("Take a bow!")`,
    predict: {
      prompt: "In the program above, how many times does Take a bow! print?",
      options: [
        { label: "1 time (after all 3 Claps)", explanation: "Yes! Take a bow! is NOT indented, so it is outside the loop." },
        { label: "3 times (after each Clap)", explanation: "It would only print 3 times if it were indented inside the loop." },
        { label: "0 times", explanation: "Lines after the loop still run once the loop finishes." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ["for i in range(2):", '    print("Hop")', 'print("Land!")'],
      frames: [
        { line: 1, variables: { i: "0" }, note: "Round 1 begins." },
        { line: 2, variables: { i: "0" }, note: "Indented -> runs inside loop.", output: "Hop" },
        { line: 1, variables: { i: "1" }, note: "Round 2 begins." },
        { line: 2, variables: { i: "1" }, note: "Indented -> runs again.", output: "Hop" },
        { line: 3, variables: { i: "1" }, note: "Not indented -> runs once at the end!", output: "Land!" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "If you move Turn Right from OUTSIDE a Repeat 3x(Forward) block to INSIDE it, what happens?",
        options: [
          { label: "Robo-Pip turns after EVERY forward step instead of only once at the end", explanation: "Exactly! Inside the loop means it repeats every round." },
          { label: "Nothing changes", explanation: "Moving a block inside changes how many times it runs." },
          { label: "The loop deletes itself", explanation: "The loop runs all blocks placed inside it." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W2-L2): How many times does for i in range(5): run its body?",
        options: [
          { label: "5 times", explanation: "Right!" },
          { label: "4 times", explanation: "range(5) runs 0, 1, 2, 3, 4 — that is 5 times." },
          { label: "6 times", explanation: "range(5) stops before 5, giving 5 iterations." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W1-L3): What is a bug?",
        options: [
          { label: "A mistake in a program that causes wrong behaviour or an error", explanation: "Correct!" },
          { label: "A special Python keyword", explanation: "Bug is the word for a coding mistake." },
          { label: "A bonus star", explanation: "Bugs are mistakes we fix during debugging." },
        ],
        correctIndex: 0,
      },
    ],
    maze: {
      title: "Inside vs Outside: Walk Then Turn",
      subtitle: "Walk 3 squares East using Repeat, then turn South and step 1 square to the flag!",
      gridSize: 5,
      start: { x: 0, y: 1, dir: 0 },
      goal: { x: 3, y: 2 },
      rocks: ["1,2", "2,2"],
      starterCommands: [],
      maxSteps: 6,
      allowRepeat: true,
      requireRepeat: true,
      maxBlocksToPass: 5,
      hint: "Keep Repeat 3x (Forward) first, then click Done on Repeat so Turn Right and Forward go OUTSIDE the loop!",
    },
    modifyTasks: [
      {
        title: "Modify 1: Put Cheer Outside",
        instruction: "Fix the indentation so Hurray! prints only ONCE at the end.",
        starterCode: `for i in range(3):\n    print("Go!")\n    print("Hurray!")`,
        tests: [{ stdin: "", stdout: "Go!\nGo!\nGo!\nHurray!\n", hidden: false }],
        methodCheck: { mustUseAst: ["for"] },
      },
      {
        title: "Modify 2: Put Turn Inside",
        instruction: "Indent print(\"Turn\") so Step and Turn both repeat 2 times.",
        starterCode: `for i in range(2):\n    print("Step")\nprint("Turn")`,
        tests: [{ stdin: "", stdout: "Step\nTurn\nStep\nTurn\n", hidden: false }],
        methodCheck: { mustUseAst: ["for"] },
      },
    ],
    makeTask: {
      goal: "Use a for loop to print Knock 3 times, then print Who is there? once outside the loop.",
      starterCode: `# Knock 3 times, then ask once\n`,
      tests: [{ stdin: "", stdout: "Knock\nKnock\nKnock\nWho is there?\n", hidden: false }],
      methodCheck: { mustUseAst: ["for"] },
      explainPrompt: "How does Python know whether a line is inside or outside a loop?",
    },
    botCheck: {
      request: "Print Hip 3 times, then print Hurray! once.",
      botCode: `for i in range(3):\n    print("Hip")\n    print("Hurray!")`,
      correctVerdict: "fix",
      reasons: [
        "Hurray! is indented inside the loop, so it prints 3 times instead of once.",
        "range(3) should be range(1).",
        "print cannot be used twice.",
      ],
      correctReasonIndex: 0,
      explanation: "Removing the 4 spaces before print(\"Hurray!\") moves it outside the loop!",
      fixedCode: `for i in range(3):\n    print("Hip")\nprint("Hurray!")`,
    },
    hints: [
      "Which lines should repeat and which line should happen only once?",
      "Check the 4 spaces at the start of each line under the for statement.",
      "Un-indent the final print so it aligns with the word for.",
    ],
  },

  {
    id: "w02-l04",
    worldId: "w02",
    worldNumber: 2,
    worldTitle: "World 2: Loop Jungle",
    orderLabel: "Lesson 4 of 5",
    title: "Fix the Broken Loop",
    concept: "loop-debug",
    estimatedMinutes: 15,
    nextLessonId: "w02-boss",
    gameEngineTag: "Bug Bazaar: Loop Repair",
    hook: "A loop can fail in two common ways: repeating the wrong number of times, or putting the wrong step inside. Let us hunt down broken loops!",
    exampleCode: `for n in range(1, 5):
    print("Step", n)`,
    predict: {
      prompt: "This loop is supposed to print Step 1 through Step 4. What does range(1, 5) actually print?",
      options: [
        { label: "Step 1, Step 2, Step 3, Step 4", explanation: "Correct! range(1, 5) starts at 1 and stops right before 5." },
        { label: "Step 1 through Step 5", explanation: "range(start, stop) never includes the stop number!" },
        { label: "Step 0 through Step 4", explanation: "Because we wrote 1 as the start, it begins at 1 instead of 0." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ["for n in range(1, 4):", '    print("Lap", n)'],
      frames: [
        { line: 1, variables: { n: "1" }, note: "Starts at 1." },
        { line: 2, variables: { n: "1" }, note: "Prints Lap 1.", output: "Lap 1" },
        { line: 1, variables: { n: "2" }, note: "Next number is 2." },
        { line: 2, variables: { n: "2" }, note: "Prints Lap 2.", output: "Lap 2" },
        { line: 1, variables: { n: "3" }, note: "Next number is 3 (stops before 4!)." },
        { line: 2, variables: { n: "3" }, note: "Prints Lap 3 and ends.", output: "Lap 3" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "Why does a robot with Repeat 5x (Forward) on a 4-square board crash?",
        options: [
          { label: "It takes one step too many and hits the edge", explanation: "Yes! Off-by-one loop counts are one of the most famous bugs in coding." },
          { label: "Repeat blocks cannot hold Forward", explanation: "Forward works great inside Repeat." },
          { label: "Boards must always be 10x10", explanation: "The loop count must match the board distance." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W2-L3): Where do you put a step that should happen only ONCE after a loop?",
        options: [
          { label: "Outside the loop (not indented)", explanation: "Spot on!" },
          { label: "Indented inside the loop", explanation: "Indented lines repeat every pass." },
          { label: "Before the loop starts", explanation: "Before the loop runs it first, not after." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W2-L1): What makes a sequence a good candidate for a loop?",
        options: [
          { label: "The same steps repeat multiple times in a row", explanation: "Exactly!" },
          { label: "Every single step is completely different", explanation: "Loops shine when steps repeat." },
          { label: "There is only 1 step total", explanation: "One step does not need a loop." },
        ],
        correctIndex: 0,
      },
    ],
    maze: {
      title: "Fix the Over-Repeating Loop",
      subtitle: "Run the broken program to see it hit the rock, then fix the Repeat count!",
      gridSize: 5,
      start: { x: 0, y: 2, dir: 0 },
      goal: { x: 3, y: 2 },
      rocks: ["4,2"],
      starterCommands: [{ kind: "repeat", times: 5, body: ["forward"] }],
      maxSteps: 6,
      allowRepeat: true,
      requireRepeat: true,
      maxBlocksToPass: 3,
      hint: "The rock sits at x = 4. Change the Repeat count so Robo-Pip stops at the flag on x = 3!",
    },
    modifyTasks: [
      {
        title: "Modify 1: Fix Off-By-One",
        instruction: "Fix range so the loop prints 1, 2, 3, 4, 5 (including 5!).",
        starterCode: `for n in range(1, 5):\n    print(n)`,
        tests: [{ stdin: "", stdout: "1\n2\n3\n4\n5\n", hidden: false }],
        methodCheck: { mustUseAst: ["for"] },
      },
      {
        title: "Modify 2: Fix the Even Numbers",
        instruction: "Fix range so it prints 2, 4, 6, 8, 10 (including 10!).",
        starterCode: `for n in range(2, 10, 2):\n    print(n)`,
        tests: [{ stdin: "", stdout: "2\n4\n6\n8\n10\n", hidden: false }],
        methodCheck: { mustUseAst: ["for"] },
      },
    ],
    makeTask: {
      goal: "Write a for loop with range() that prints 3, 6, 9, 12 on separate lines.",
      starterCode: `# Print multiples of 3 up to 12\n`,
      tests: [{ stdin: "", stdout: "3\n6\n9\n12\n", hidden: false }],
      methodCheck: { mustUseAst: ["for"] },
      explainPrompt: "Why did your stop number in range() need to be bigger than 12?",
    },
    botCheck: {
      request: "Print the even numbers from 2 to 10.",
      botCode: `for n in range(2, 10, 2):\n    print(n)`,
      correctVerdict: "fix",
      reasons: [
        "range(2, 10, 2) stops before 10, so 10 is missing! It needs range(2, 11, 2).",
        "The third number 2 should be 10.",
        "print(n) should be print(\"n\").",
      ],
      correctReasonIndex: 0,
      explanation: "Python's range() stops BEFORE the end value, so 11 includes 10!",
      fixedCode: `for n in range(2, 11, 2):\n    print(n)`,
    },
    hints: [
      "Remember: range(start, stop, step) stops right BEFORE stop.",
      "To include 12 when counting by 3, what stop number is just above 12?",
      "Try for n in range(3, 13, 3): followed by print(n).",
    ],
  },

  {
    id: "w02-boss",
    worldId: "w02",
    worldNumber: 2,
    worldTitle: "World 2: Loop Jungle",
    orderLabel: "Boss Project (5 of 5)",
    title: "Boss: Garden Path in Fewest Blocks",
    concept: "loop",
    estimatedMinutes: 18,
    isBoss: true,
    nextLessonId: "w03-l01",
    gameEngineTag: "Loop Packer Boss",
    hook: "World 2 Boss! Water the jungle garden path in 5 blocks or fewer using Repeat blocks, then complete the Python loop check to unlock World 3: Choice Castle!",
    exampleCode: `for side in range(4):
    print("Watering side", side + 1)
print("Garden ready!")`,
    predict: {
      prompt: "If a garden has 4 sides and we put print(\"Garden ready!\") OUTSIDE the loop, how many total lines print?",
      options: [
        { label: "5 lines (4 sides + 1 Garden ready!)", explanation: "Yes! 4 lines from the loop + 1 line after the loop = 5 lines." },
        { label: "4 lines", explanation: "Don't forget the final print outside the loop!" },
        { label: "8 lines", explanation: "Garden ready! is outside the loop, so it prints once, not 4 times." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ["for side in range(4):", '    print("Side", side + 1)', 'print("Garden ready!")'],
      frames: [
        { line: 1, variables: { side: "0" }, note: "Side 1 of 4." },
        { line: 2, variables: { side: "0" }, note: "Prints Side 1.", output: "Side 1" },
        { line: 1, variables: { side: "3" }, note: "Final pass: Side 4 of 4." },
        { line: 2, variables: { side: "3" }, note: "Prints Side 4.", output: "Side 4" },
        { line: 3, variables: { side: "3" }, note: "Loop done -> prints Garden ready!.", output: "Garden ready!" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "Why does our answer checker reject writing only print(\"Garden ready!\") with no loop?",
        options: [
          { label: "Because the goal is to practise loops, not just fake the final message", explanation: "Spot on! A real solution uses the loop AND produces the right result." },
          { label: "Because print does not work in World 2", explanation: "print works fine, but the loop is required too." },
          { label: "Because Garden ready! is misspelled", explanation: "The spelling is right — the loop was missing!" },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W2-L4): What does range(1, 4) produce?",
        options: [
          { label: "1, 2, 3", explanation: "Yes! Starts at 1 and stops before 4." },
          { label: "1, 2, 3, 4", explanation: "4 is excluded." },
          { label: "0, 1, 2, 3", explanation: "Starting at 1 skips 0." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W2-L2): What is the benefit of packing 4 identical Forward steps into Repeat 4x?",
        options: [
          { label: "Uses fewer blocks and is easy to resize later", explanation: "Correct!" },
          { label: "Makes the robot walk sideways", explanation: "It walks the exact same path with cleaner code." },
          { label: "Skips all rocks automatically", explanation: "You still need turns or If blocks for rocks." },
        ],
        correctIndex: 0,
      },
    ],
    // Blocks-only Boss (Python turtle moved to World 7 per Section 4 & B18!)
    maze: {
      title: "World 2 Boss: Fewest-Blocks Garden Path",
      subtitle: "Guide Robo-Pip to the garden flag in 5 blocks or fewer using Repeat!",
      gridSize: 5,
      start: { x: 0, y: 0, dir: 0 },
      goal: { x: 3, y: 3 },
      rocks: ["1,1", "2,1", "1,2", "2,2"],
      starterCommands: [],
      maxSteps: 6,
      allowRepeat: true,
      requireRepeat: true,
      maxBlocksToPass: 5,
      hint: "Try Repeat 3x (Forward), then Turn Right, then Repeat 3x (Forward) — or put both inside Repeat 2x (Repeat? No, try 2 small repeats or 1 clever loop: Repeat 2x [Forward, Forward, Forward, Right]? Even simpler: walk East 3 then South 3!).",
    },
    modifyTasks: [
      {
        title: "Modify 1: Water 4 Garden Rows",
        instruction: "Use a for loop to print Row watered 4 times.",
        starterCode: `for r in range(2):\n    print("Row watered")`,
        tests: [
          {
            stdin: "",
            stdout: "Row watered\nRow watered\nRow watered\nRow watered\n",
            hidden: false,
          },
        ],
        methodCheck: { mustUseAst: ["for"] },
      },
      {
        title: "Modify 2: Add Garden Ready Banner",
        instruction: "Print Row watered 3 times in a loop, then Garden ready! once after.",
        starterCode: `for r in range(3):\n    print("Row watered")\n# Add final banner below`,
        tests: [
          {
            stdin: "",
            stdout: "Row watered\nRow watered\nRow watered\nGarden ready!\n",
            hidden: false,
          },
        ],
        methodCheck: { mustUseAst: ["for"] },
      },
    ],
    makeTask: {
      goal: "Write a Python for loop that prints Side 1, Side 2, Side 3, Side 4 and then prints Garden ready! once at the end. (Shortcut print-only answers are blocked!)",
      starterCode: `# Use a for loop for all 4 sides, then print Garden ready!\n`,
      tests: [
        {
          stdin: "",
          stdout: "Side 1\nSide 2\nSide 3\nSide 4\nGarden ready!\n",
          hidden: false,
        },
      ],
      methodCheck: {
        mustUseAst: ["for"],
        customMissingFeedback: {
          for: "Your message might look close, but you must use a real for loop to walk all 4 sides!",
        },
      },
      explainPrompt: "Explain what your for loop repeats and why Garden ready! only prints once.",
    },
    botCheck: {
      request: "Use a loop to water 4 sides and print Garden ready!.",
      botCode: `print("Garden ready!")`,
      correctVerdict: "reject",
      reasons: [
        "The bot cheated by skipping the loop completely and only printing the end message!",
        "The quotes around Garden ready! are wrong.",
        "Python does not allow exclamation marks.",
      ],
      correctReasonIndex: 0,
      explanation: "Great catch! Never accept shortcut code that skips the real work.",
      fixedCode: `for s in range(1, 5):\n    print("Side", s)\nprint("Garden ready!")`,
    },
    hints: [
      "What range gives you the numbers 1, 2, 3, and 4?",
      "Use range(1, 5) inside a for loop, then put print(\"Garden ready!\") un-indented after it.",
      "for s in range(1, 5):\\n    print(\"Side\", s)\\nprint(\"Garden ready!\")",
    ],
  },

  // ================= WORLD 3: CHOICE CASTLE (4 lessons — BEFORE World 4!) =================
  {
    id: "w03-l01",
    worldId: "w03",
    worldNumber: 3,
    worldTitle: "World 3: Choice Castle",
    orderLabel: "Lesson 1 of 4",
    title: "True or False? Checking Ahead",
    concept: "boolean",
    estimatedMinutes: 15,
    nextLessonId: "w03-l02",
    gameEngineTag: "Castle Guard & If-Rock Block",
    hook: "Welcome to Choice Castle! Computers make decisions by asking Yes/No (True/False) questions — like: Is there a rock right in front of Robo-Pip?",
    exampleCode: `rock_ahead = True
if rock_ahead:
    print("Turn to avoid the rock!")`,
    predict: {
      prompt: "If rock_ahead is set to False, what will the program above print?",
      options: [
        { label: "Nothing — the if block is skipped", explanation: "Correct! An if block only runs when its condition is True." },
        { label: "Turn to avoid the rock!", explanation: "That only runs when rock_ahead is True." },
        { label: "False", explanation: "There is no print(rock_ahead) line." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ["rock_ahead = True", "if rock_ahead:", '    print("Turn!")', 'print("Keep going")'],
      frames: [
        { line: 1, variables: { rock_ahead: "True" }, note: "Sensor sees a rock -> True." },
        { line: 2, variables: { rock_ahead: "True" }, note: "Condition is True, so enter the if block." },
        { line: 3, variables: { rock_ahead: "True" }, note: "Prints Turn!.", output: "Turn!" },
        { line: 4, variables: { rock_ahead: "True" }, note: "Runs after the if block.", output: "Keep going" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "What are the only two Boolean values in coding?",
        options: [
          { label: "True and False", explanation: "Yes! Every condition evaluates to either True or False." },
          { label: "Maybe and Sometimes", explanation: "Computers need a definite True or False answer." },
          { label: "1 and 100", explanation: "Booleans are True and False." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W2-L3): How does Python group lines inside an if or for block?",
        options: [
          { label: "By indenting them with spaces", explanation: "Yes! Indentation shows what belongs inside." },
          { label: "By writing them in ALL CAPS", explanation: "Python uses indentation, not caps." },
          { label: "By putting them on the same line", explanation: "Indented lines below the colon form the block." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W1-L3): Why do we predict before running code?",
        options: [
          { label: "To test our understanding and notice surprises immediately", explanation: "Exactly! That is the heart of PRIMM." },
          { label: "Because computers break if you run too fast", explanation: "Predicting trains your brain to read code like a computer." },
          { label: "To earn bonus points for guessing", explanation: "A wrong prediction never costs stars — it helps you learn!" },
        ],
        correctIndex: 0,
      },
    ],
    maze: {
      title: "Choice Castle: Use If Rock Ahead!",
      subtitle: "Use the If Rock → Turn block so Robo-Pip senses the rock and turns safely!",
      gridSize: 4,
      start: { x: 0, y: 1, dir: 0 },
      goal: { x: 1, y: 2 },
      rocks: ["2,1"],
      starterCommands: ["forward"],
      maxSteps: 6,
      allowRepeat: false,
      allowIf: true,
      requireIf: true,
      hint: "After stepping to (1,1), add If Rock Ahead → Turn Right, then Forward!",
    },
    modifyTasks: [
      {
        title: "Modify 1: Trigger the Alarm",
        instruction: "Change gate_open to True so it prints Welcome inside!",
        starterCode: `gate_open = False\nif gate_open:\n    print("Welcome inside!")`,
        tests: [{ stdin: "", stdout: "Welcome inside!\n", hidden: false }],
        methodCheck: { mustUseAst: ["if"] },
      },
      {
        title: "Modify 2: Check a Number",
        instruction: "Set keys = 1 and print Door unlocked! if keys == 1.",
        starterCode: `keys = 0\nif keys == 1:\n    print("Door unlocked!")`,
        tests: [{ stdin: "", stdout: "Door unlocked!\n", hidden: false }],
        methodCheck: { mustUseAst: ["if"] },
      },
    ],
    makeTask: {
      goal: "Create a variable has_badge = True and use an if statement to print Enter Castle!.",
      starterCode: `# Set has_badge and write an if check\n`,
      tests: [{ stdin: "", stdout: "Enter Castle!\n", hidden: false }],
      methodCheck: { mustUseAst: ["if", "assign"] },
      explainPrompt: "Explain what happens to your code if you change has_badge to False.",
    },
    botCheck: {
      request: "Print Stop! when red_light is True.",
      botCode: `red_light = True\nif red_light:\nprint("Stop!")`,
      correctVerdict: "fix",
      reasons: [
        "print(\"Stop!\") is not indented under the if statement, causing an IndentationError.",
        "True must be lowercase true.",
        "red_light cannot have an underscore.",
      ],
      correctReasonIndex: 0,
      explanation: "Lines inside an if block must be indented by 4 spaces!",
      fixedCode: `red_light = True\nif red_light:\n    print("Stop!")`,
    },
    hints: [
      "Remember to put a colon : at the end of the if line.",
      "Indent the print line under if by 4 spaces.",
      "has_badge = True\\nif has_badge:\\n    print(\"Enter Castle!\")",
    ],
  },

  {
    id: "w03-l02",
    worldId: "w03",
    worldNumber: 3,
    worldTitle: "World 3: Choice Castle",
    orderLabel: "Lesson 2 of 4",
    title: "If and Else Paths",
    concept: "if-else",
    estimatedMinutes: 15,
    nextLessonId: "w03-l03",
    gameEngineTag: "Castle Guard (G7)",
    hook: "An if/else fork gives your program two paths: one when the condition is True, and a backup plan when it is False.",
    exampleCode: `raining = False
if raining:
    print("Take an umbrella")
else:
    print("Wear sunglasses")`,
    predict: {
      prompt: "With raining = False above, which line prints?",
      options: [
        { label: "Wear sunglasses", explanation: "Yes! Since raining is False, Python skips if and runs else." },
        { label: "Take an umbrella", explanation: "That only runs when raining is True." },
        { label: "Both lines print", explanation: "In an if/else, ONLY one branch ever runs." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ["raining = False", "if raining:", '    print("Umbrella")', "else:", '    print("Sunglasses")'],
      frames: [
        { line: 1, variables: { raining: "False" }, note: "raining is False." },
        { line: 2, variables: { raining: "False" }, note: "Is raining True? No -> skip to else." },
        { line: 4, variables: { raining: "False" }, note: "Enter else branch." },
        { line: 5, variables: { raining: "False" }, note: "Prints Sunglasses.", output: "Sunglasses" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "Can BOTH the if branch and the else branch run at the same time?",
        options: [
          { label: "Never — it is always strictly one or the other", explanation: "Correct! That is why if/else is called a fork in the road." },
          { label: "Yes, if you indent them both", explanation: "Even indented, only one branch executes per check." },
          { label: "Only inside a loop", explanation: "Even inside a loop, each pass picks only one branch." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W3-L1): What value makes an if block run?",
        options: [
          { label: "True", explanation: "Yes!" },
          { label: "False", explanation: "False skips the if block." },
          { label: "Zero", explanation: "Zero is treated as False." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W2-L4): What does range(1, 3) count?",
        options: [
          { label: "1 and 2", explanation: "Right! Stops before 3." },
          { label: "1, 2, and 3", explanation: "The stop value 3 is not included." },
          { label: "Only 3", explanation: "It starts at 1." },
        ],
        correctIndex: 0,
      },
    ],
    castleGuard: {
      goal: "Pick the rule that lets ONLY visitors with a golden key enter the castle!",
      visitors: [
        { name: "Amina", traits: "Has golden key", shouldEnter: true },
        { name: "Tariq", traits: "No key, has map", shouldEnter: false },
        { name: "Sana", traits: "Has golden key", shouldEnter: true },
      ],
      ruleOptions: [
        { label: "if has_key: Enter else: Stop", allowedVisitors: ["Amina", "Sana"] },
        { label: "if has_map: Enter else: Stop", allowedVisitors: ["Tariq"] },
        { label: "if True: Enter else: Stop", allowedVisitors: ["Amina", "Tariq", "Sana"] },
      ],
      correctRuleIndex: 0,
    },
    modifyTasks: [
      {
        title: "Modify 1: Flip the Branch",
        instruction: "Change score to 80 so the program prints Pass!.",
        starterCode: `score = 40\nif score >= 50:\n    print("Pass!")\nelse:\n    print("Try again")`,
        tests: [{ stdin: "", stdout: "Pass!\n", hidden: false }],
        methodCheck: { mustUseAst: ["if"] },
      },
      {
        title: "Modify 2: Test the Else Path",
        instruction: "Change age to 8 so it prints Junior Ticket.",
        starterCode: `age = 14\nif age >= 12:\n    print("Regular Ticket")\nelse:\n    print("Junior Ticket")`,
        tests: [{ stdin: "", stdout: "Junior Ticket\n", hidden: false }],
        methodCheck: { mustUseAst: ["if"] },
      },
    ],
    makeTask: {
      goal: "Set has_key = False. Write an if/else that prints Open Gate if has_key is True, otherwise prints Locked!.",
      starterCode: `# Write an if/else gate check\n`,
      tests: [{ stdin: "", stdout: "Locked!\n", hidden: false }],
      methodCheck: { mustUseAst: ["if", "assign"] },
      explainPrompt: "Explain which branch ran and why.",
    },
    botCheck: {
      request: "Print Open if has_key is True, else print Locked.",
      botCode: `has_key = False\nif has_key:\n    print("Open")\nelse\n    print("Locked")`,
      correctVerdict: "fix",
      reasons: [
        "The else line is missing a colon : at the end.",
        "has_key must be True.",
        "else should be spelled otherwise.",
      ],
      correctReasonIndex: 0,
      explanation: "Both if and else need a colon : before their indented block!",
      fixedCode: `has_key = False\nif has_key:\n    print("Open")\nelse:\n    print("Locked")`,
    },
    hints: [
      "Does your else line end with a colon : ?",
      "Indent the print lines under both if and else.",
      "has_key = False\\nif has_key:\\n    print(\"Open Gate\")\\nelse:\\n    print(\"Locked!\")",
    ],
  },

  {
    id: "w03-l03",
    worldId: "w03",
    worldNumber: 3,
    worldTitle: "World 3: Choice Castle",
    orderLabel: "Lesson 3 of 4",
    title: "Counting With a Score Box",
    concept: "variable",
    estimatedMinutes: 15,
    nextLessonId: "w03-boss",
    gameEngineTag: "Variable Vault (G8)",
    hook: "A variable is a labelled box that remembers a value — like your game score! Watch the box update live as each line runs.",
    exampleCode: `coins = 0
coins = coins + 5
coins = coins + 3
print("Coins:", coins)`,
    predict: {
      prompt: "After coins starts at 0, adds 5, and adds 3, what prints?",
      options: [
        { label: "Coins: 8", explanation: "Yes! 0 -> 5 -> 8." },
        { label: "Coins: 3", explanation: "coins = coins + 3 adds to 5 instead of replacing it with 3." },
        { label: "Coins: 53", explanation: "These are numbers, so + adds them (5 + 3 = 8)." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ["coins = 0", "coins = coins + 5", "coins = coins + 3", "print(coins)"],
      frames: [
        { line: 1, variables: { coins: "0" }, note: "Creates box labelled coins holding 0." },
        { line: 2, variables: { coins: "5" }, note: "Reads 0, adds 5, stores 5 back in coins." },
        { line: 3, variables: { coins: "8" }, note: "Reads 5, adds 3, stores 8 back in coins." },
        { line: 4, variables: { coins: "8" }, note: "Prints 8.", output: "8" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "What happens if you write score = 10 and then score = 4?",
        options: [
          { label: "score now holds 4 (the old 10 is replaced)", explanation: "Correct! A variable box holds one value at a time." },
          { label: "score holds 14", explanation: "To add, you must write score = score + 4." },
          { label: "Python throws an error", explanation: "Updating a variable is completely normal." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W3-L2): What punctuation must appear at the end of an if or else line?",
        options: [
          { label: "A colon (:)", explanation: "Yes!" },
          { label: "A question mark (?)", explanation: "Python uses a colon, not a question mark." },
          { label: "A period (.)", explanation: "Python uses a colon to start a block." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W2-L2): Which Python keyword repeats code a fixed number of times?",
        options: [
          { label: "for", explanation: "Correct! for i in range(...)." },
          { label: "repeat", explanation: "Blocks say Repeat; Python uses for." },
          { label: "jump", explanation: "Python uses for and while for loops." },
        ],
        correctIndex: 0,
      },
    ],
    modifyTasks: [
      {
        title: "Modify 1: Add Bonus Coins",
        instruction: "Add 10 more to score so it prints 15.",
        starterCode: `score = 5\n# Add 10 to score\nprint(score)`,
        tests: [{ stdin: "", stdout: "15\n", hidden: false }],
        methodCheck: { mustUseAst: ["assign"] },
      },
      {
        title: "Modify 2: Spend 3 Coins",
        instruction: "Subtract 3 from coins so it prints 7.",
        starterCode: `coins = 10\n# Subtract 3 from coins\nprint(coins)`,
        tests: [{ stdin: "", stdout: "7\n", hidden: false }],
        methodCheck: { mustUseAst: ["assign"] },
      },
    ],
    makeTask: {
      goal: "Start points = 0, add 4 twice (using a loop or two lines), and print points (which should print 8).",
      starterCode: `# Start points at 0 and add 4 twice\n`,
      tests: [{ stdin: "", stdout: "8\n", hidden: false }],
      methodCheck: { mustUseAst: ["assign"] },
      explainPrompt: "Explain what points = points + 4 does to the value inside the points box.",
    },
    botCheck: {
      request: "Start score at 10 and add 5 to it.",
      botCode: `score = 10\nscore = 5\nprint(score)`,
      correctVerdict: "fix",
      reasons: [
        "Line 2 replaces 10 with 5 instead of adding 5 (it should be score = score + 5).",
        "score must start at 0.",
        "print(score) needs quotes around score.",
      ],
      correctReasonIndex: 0,
      explanation: "Writing score = 5 overwrites the old value; score = score + 5 adds to it!",
      fixedCode: `score = 10\nscore = score + 5\nprint(score)`,
    },
    hints: [
      "How do you add 4 to the current value of points?",
      "Use points = points + 4.",
      "points = 0\\npoints = points + 4\\npoints = points + 4\\nprint(points)",
    ],
  },

  {
    id: "w03-boss",
    worldId: "w03",
    worldNumber: 3,
    worldTitle: "World 3: Choice Castle",
    orderLabel: "Boss Project (4 of 4)",
    title: "Boss: The Castle Guard",
    concept: "if-else",
    estimatedMinutes: 18,
    isBoss: true,
    nextLessonId: "w04-l01",
    gameEngineTag: "Castle Guard Boss (G7)",
    hook: "World 3 Boss! Program the Castle Guard using variables and if/else rules to decide who may enter. Finishing this unlocks World 4: Bridge to Python!",
    exampleCode: `stars = 3
if stars >= 2:
    print("Welcome to Choice Castle!")
else:
    print("Earn more stars first!")`,
    predict: {
      prompt: "If stars = 2, what does the Castle Guard print?",
      options: [
        { label: "Welcome to Choice Castle!", explanation: "Yes! 2 >= 2 is True (greater than OR equal)." },
        { label: "Earn more stars first!", explanation: ">= includes equality, so 2 passes!" },
        { label: "Nothing", explanation: "One of the two branches always prints." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ["stars = 2", "if stars >= 2:", '    print("Welcome!")', "else:", '    print("Wait!")'],
      frames: [
        { line: 1, variables: { stars: "2" }, note: "Visitor has 2 stars." },
        { line: 2, variables: { stars: "2" }, note: "Is 2 >= 2? True!" },
        { line: 3, variables: { stars: "2" }, note: "Guard opens the gate.", output: "Welcome!" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "What is the difference between > 2 and >= 2?",
        options: [
          { label: ">= 2 includes 2 itself, while > 2 requires 3 or more", explanation: "Exactly right!" },
          { label: "They mean the exact same thing", explanation: "The = sign makes 2 pass too." },
          { label: ">= means less than", explanation: "<= means less than or equal." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W3-L3): After x = 3 and x = x + 2, what is x?",
        options: [
          { label: "5", explanation: "Yes! 3 + 2 = 5." },
          { label: "2", explanation: "x + 2 adds 2 to 3." },
          { label: "32", explanation: "Numbers add mathematically." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W2-Boss): Why must a solution use a loop when asked for one?",
        options: [
          { label: "So the code actually solves the problem generally, not just a shortcut", explanation: "Spot on!" },
          { label: "Only because loops look colourful", explanation: "Loops make code scalable and clean." },
          { label: "Otherwise Python refuses to run print", explanation: "print works alone, but the method matters!" },
        ],
        correctIndex: 0,
      },
    ],
    castleGuard: {
      goal: "Boss Rule: Only visitors with at least 3 stars may cross the drawbridge!",
      visitors: [
        { name: "Zara", traits: "4 stars", shouldEnter: true },
        { name: "Bilal", traits: "3 stars", shouldEnter: true },
        { name: "Omar", traits: "1 star", shouldEnter: false },
      ],
      ruleOptions: [
        { label: "if stars >= 3: Enter else: Stop", allowedVisitors: ["Zara", "Bilal"] },
        { label: "if stars > 3: Enter else: Stop", allowedVisitors: ["Zara"] },
        { label: "if stars >= 1: Enter else: Stop", allowedVisitors: ["Zara", "Bilal", "Omar"] },
      ],
      correctRuleIndex: 0,
    },
    modifyTasks: [
      {
        title: "Modify 1: Raise the Requirement",
        instruction: "Change the rule to stars >= 5 so a visitor with 4 stars gets Need 5 stars.",
        starterCode: `stars = 4\nif stars >= 2:\n    print("Enter")\nelse:\n    print("Need 5 stars")`,
        tests: [{ stdin: "", stdout: "Need 5 stars\n", hidden: false }],
        methodCheck: { mustUseAst: ["if"] },
      },
      {
        title: "Modify 2: Pass With Exact Match",
        instruction: "Use >= 3 with stars = 3 so it prints Guard salutes!",
        starterCode: `stars = 3\nif stars > 3:\n    print("Guard salutes!")\nelse:\n    print("Stop")`,
        tests: [{ stdin: "", stdout: "Guard salutes!\n", hidden: false }],
        methodCheck: { mustUseAst: ["if"] },
      },
    ],
    makeTask: {
      goal: "Set tickets = 2. If tickets >= 2 print Cross the bridge!, else print Buy a ticket!.",
      starterCode: `# Build your Castle Guard check\n`,
      tests: [{ stdin: "", stdout: "Cross the bridge!\n", hidden: false }],
      methodCheck: { mustUseAst: ["if", "assign"] },
      explainPrompt: "Explain why >= 2 is better than > 2 if someone with exactly 2 tickets should enter.",
    },
    botCheck: {
      request: "Let visitors with 3 or more stars enter.",
      botCode: `stars = 3\nif stars > 3:\n    print("Enter")\nelse:\n    print("Stop")`,
      correctVerdict: "fix",
      reasons: [
        "The bot wrote > 3 instead of >= 3, so someone with 3 stars is wrongly stopped!",
        "The bot forgot quotes around 3.",
        "stars cannot be 3.",
      ],
      correctReasonIndex: 0,
      explanation: "Edge cases matter! '3 or more' means >= 3.",
      fixedCode: `stars = 3\nif stars >= 3:\n    print("Enter")\nelse:\n    print("Stop")`,
    },
    hints: [
      "Use >= to mean 'greater than or equal to'.",
      "Check both colons (if ...: and else:) and 4-space indentation.",
      "tickets = 2\\nif tickets >= 2:\\n    print(\"Cross the bridge!\")\\nelse:\\n    print(\"Buy a ticket!\")",
    ],
  },

  // ================= WORLD 4: BRIDGE TO PYTHON (4 lessons) =================
  {
    id: "w04-l01",
    worldId: "w04",
    worldNumber: 4,
    worldTitle: "World 4: Bridge to Python",
    orderLabel: "Lesson 1 of 4",
    title: "Same Program, Two Languages",
    concept: "bridge",
    estimatedMinutes: 15,
    nextLessonId: "w04-l02",
    gameEngineTag: "Blocks-to-Python Bridge",
    hook: "Every block you used in Worlds 1 to 3 is real Python in disguise! Today you will see blocks and Python side by side and run the exact same program in Python.",
    exampleCode: `# Block: Repeat 3x -> Say "Salam!"
for i in range(3):
    print("Salam!")`,
    predict: {
      prompt: "Which Python line matches the block: Say 'Salam from Lahore!'?",
      options: [
        { label: 'print("Salam from Lahore!")', isCode: true, explanation: "Yes! print() is Python's version of the Say block." },
        { label: 'say("Salam from Lahore!")', isCode: true, explanation: "Python uses print(), not say()." },
        { label: 'print(Salam from Lahore!)', isCode: true, explanation: "Text in Python must always be wrapped in quotes." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ['greeting = "Salam!"', "for i in range(2):", "    print(greeting)"],
      frames: [
        { line: 1, variables: { greeting: '"Salam!"' }, note: "Stores text in a variable box." },
        { line: 2, variables: { greeting: '"Salam!"', i: "0" }, note: "Repeat 2x — pass 1." },
        { line: 3, variables: { greeting: '"Salam!"', i: "0" }, note: "Prints Salam!.", output: "Salam!" },
        { line: 2, variables: { greeting: '"Salam!"', i: "1" }, note: "Repeat 2x — pass 2." },
        { line: 3, variables: { greeting: '"Salam!"', i: "1" }, note: "Prints Salam! again.", output: "Salam!" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "Why do lines starting with # not print anything?",
        options: [
          { label: "# starts a comment — a note for humans that Python ignores", explanation: "Correct! Comments explain code to people." },
          { label: "# is a broken line", explanation: "Comments are helpful notes, not errors." },
          { label: "# deletes the next line", explanation: "Comments only ignore the rest of their own line." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W3-Boss): What does >= mean?",
        options: [
          { label: "Greater than or equal to", explanation: "Yes!" },
          { label: "Less than", explanation: "< means less than." },
          { label: "Not equal", explanation: "!= means not equal." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W2-L3): What happens to a line with no indentation after a for loop?",
        options: [
          { label: "It runs once after the loop ends", explanation: "Correct!" },
          { label: "It repeats forever", explanation: "Un-indented lines are outside the loop." },
          { label: "It never runs", explanation: "It runs right after the loop finishes." },
        ],
        correctIndex: 0,
      },
    ],
    jigsaw: {
      prompt: "Assemble the Python version of: Set name to Pip, then greet Pip twice!",
      scrambledLines: ['    print("Hi", name)', 'name = "Pip"', "for i in range(2):"],
      correctOrder: ['name = "Pip"', "for i in range(2):", '    print("Hi", name)'],
    },
    modifyTasks: [
      {
        title: "Modify 1: Translate Say Block",
        instruction: "Change the message so it prints Bridge crossed!.",
        starterCode: `print("Hello!")`,
        tests: [{ stdin: "", stdout: "Bridge crossed!\n", hidden: false }],
      },
      {
        title: "Modify 2: Repeat Twice in Python",
        instruction: "Use a for loop to print Python rocks! 2 times.",
        starterCode: `for i in range(1):\n    print("Python rocks!")`,
        tests: [{ stdin: "", stdout: "Python rocks!\nPython rocks!\n", hidden: false }],
        methodCheck: { mustUseAst: ["for"] },
      },
    ],
    makeTask: {
      goal: "Write Python that stores your city name in city = \"Multan\" and prints Salam from Multan!.",
      starterCode: `# Store city and print greeting\n`,
      tests: [{ stdin: "", stdout: "Salam from Multan!\n", hidden: false }],
      methodCheck: { mustUseAst: ["assign"] },
      explainPrompt: "Explain which part of your code is the variable and which part is the output command.",
    },
    botCheck: {
      request: "Print Salam! in Python.",
      botCode: `Print("Salam!")`,
      correctVerdict: "fix",
      reasons: [
        "Python is case-sensitive — print must be all lowercase, not Print!",
        "Salam needs two pairs of quotes.",
        "Python does not use parentheses.",
      ],
      correctReasonIndex: 0,
      explanation: "In Python, Print and print are different. Always use lowercase print()!",
      fixedCode: `print("Salam!")`,
    },
    hints: [
      "Remember print() is always lowercase.",
      "You can combine strings or print with a comma or +.",
      'city = "Multan"\\nprint("Salam from " + city + "!")',
    ],
  },

  {
    id: "w04-l02",
    worldId: "w04",
    worldNumber: 4,
    worldTitle: "World 4: Bridge to Python",
    orderLabel: "Lesson 2 of 4",
    title: "Your First Python: print()",
    concept: "print",
    estimatedMinutes: 15,
    nextLessonId: "w04-l03",
    gameEngineTag: "Python Output Lab",
    hook: "The print() function displays text, numbers, or even math answers on screen. Notice the difference between printing a string in quotes and printing math!",
    exampleCode: `print("2 + 3")
print(2 + 3)`,
    predict: {
      prompt: "What will those two lines print?",
      options: [
        { label: "2 + 3 on line 1, then 5 on line 2", explanation: "Spot on! Quotes mean literal text; no quotes means calculate the math!" },
        { label: "5 on both lines", explanation: "Inside quotes, Python prints the exact characters 2 + 3." },
        { label: "2 + 3 on both lines", explanation: "Without quotes, Python calculates 2 + 3 = 5." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ['print("2 + 3")', "print(2 + 3)"],
      frames: [
        { line: 1, variables: {}, note: "Inside quotes -> literal text string.", output: "2 + 3" },
        { line: 2, variables: {}, note: "No quotes -> Python adds 2 and 3 to get 5.", output: "5" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "What happens if you write print(Hello) with NO quotes around Hello?",
        options: [
          { label: "NameError — Python thinks Hello is a variable name!", explanation: "Yes! Words without quotes are treated as variable names." },
          { label: "It prints Hello normally", explanation: "Plain text always needs quotes." },
          { label: "It prints 0", explanation: "Python raises a NameError." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W4-L1): Why did Print(\"Hi\") fail?",
        options: [
          { label: "print must be lowercase in Python", explanation: "Correct!" },
          { label: "Hi is too short", explanation: "Strings can be any length." },
          { label: "Quotes are not allowed", explanation: "Strings require quotes." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W3-L1): Is 5 > 2 True or False?",
        options: [
          { label: "True", explanation: "Yes! 5 is greater than 2." },
          { label: "False", explanation: "5 is indeed bigger than 2." },
          { label: "Error", explanation: "Comparing two numbers gives a Boolean." },
        ],
        correctIndex: 0,
      },
    ],
    modifyTasks: [
      {
        title: "Modify 1: Print a Math Answer",
        instruction: "Change the line so Python calculates and prints 12 * 3 (which is 36).",
        starterCode: `print("12 * 3")`,
        tests: [{ stdin: "", stdout: "36\n", hidden: false }],
      },
      {
        title: "Modify 2: Label + Calculation",
        instruction: "Print Total: 25 using print(\"Total:\", 10 + 15).",
        starterCode: `print("Total:", 10)`,
        tests: [{ stdin: "", stdout: "Total: 25\n", hidden: false }],
      },
    ],
    makeTask: {
      goal: "Print Pylo Score: on line 1, and print the math result of 7 * 8 on line 2.",
      starterCode: `# Print text on line 1, math on line 2\n`,
      tests: [{ stdin: "", stdout: "Pylo Score:\n56\n", hidden: false }],
      explainPrompt: "Explain the difference between print(\"7 * 8\") and print(7 * 8).",
    },
    botCheck: {
      request: "Calculate and print 6 + 4.",
      botCode: `print("6 + 4")`,
      correctVerdict: "fix",
      reasons: [
        "Putting quotes around 6 + 4 prints the text 6 + 4 instead of calculating 10.",
        "The + sign is wrong.",
        "print needs two sets of parentheses.",
      ],
      correctReasonIndex: 0,
      explanation: "Remove the quotes so Python actually calculates 6 + 4!",
      fixedCode: `print(6 + 4)`,
    },
    hints: [
      "Should 7 * 8 have quotes around it if you want Python to multiply?",
      "Line 1 needs quotes; line 2 needs NO quotes.",
      'print("Pylo Score:")\\nprint(7 * 8)',
    ],
  },

  {
    id: "w04-l03",
    worldId: "w04",
    worldNumber: 4,
    worldTitle: "World 4: Bridge to Python",
    orderLabel: "Lesson 3 of 4",
    title: "Quotes, Lines & Tiny Bugs",
    concept: "syntax",
    estimatedMinutes: 15,
    nextLessonId: "w04-boss",
    gameEngineTag: "Bug Bazaar: Syntax Fixer",
    hook: "Every opening quote needs a matching closing quote, and every opening parenthesis needs a closing one. Let us practise reading Pip's error messages!",
    exampleCode: `print("Pip's Python Adventure")
print("Line 2 works too!")`,
    predict: {
      prompt: "Why does print('Pip's Adventure') cause a SyntaxError?",
      options: [
        { label: "The apostrophe in Pip's closes the single quote too early", explanation: "Yes! Wrap text containing an apostrophe in double quotes instead." },
        { label: "Pip is too short", explanation: "The bug is the matching quote mark." },
        { label: "Spaces are not allowed inside quotes", explanation: "Spaces are totally fine inside strings." },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ['print("Pip\'s map")', 'print("Ready!")'],
      frames: [
        { line: 1, variables: {}, note: "Double quotes safely wrap the apostrophe inside.", output: "Pip's map" },
        { line: 2, variables: {}, note: "Second line prints cleanly.", output: "Ready!" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "What should you look at first when Python shows a SyntaxError on line 2?",
        options: [
          { label: "Check line 2 (and the end of line 1) for missing quotes or parentheses", explanation: "Correct! Unclosed quotes or parentheses often show up on that line or the next." },
          { label: "Restart your computer", explanation: "SyntaxErrors are just tiny typos in your code!" },
          { label: "Delete all lines", explanation: "Just fix the missing symbol." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W4-L2): What does print(4 + 5) output?",
        options: [
          { label: "9", explanation: "Yes! No quotes means Python calculates 4 + 5." },
          { label: "4 + 5", explanation: "That would require quotes." },
          { label: "45", explanation: "Numbers add mathematically." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W3-L2): In an if/else statement, when does else run?",
        options: [
          { label: "When the if condition is False", explanation: "Spot on!" },
          { label: "When the if condition is True", explanation: "True runs the if block." },
          { label: "Always", explanation: "Only one branch runs." },
        ],
        correctIndex: 0,
      },
    ],
    modifyTasks: [
      {
        title: "Modify 1: Fix the Missing Quote",
        instruction: "Repair the broken quote so it prints Fixed it!.",
        starterCode: `print("Fixed it!)`,
        tests: [{ stdin: "", stdout: "Fixed it!\n", hidden: false }],
      },
      {
        title: "Modify 2: Fix the Apostrophe",
        instruction: "Use double quotes so it prints Pip's hat.",
        starterCode: `print('Pip's hat')`,
        tests: [{ stdin: "", stdout: "Pip's hat\n", hidden: false }],
      },
    ],
    makeTask: {
      goal: "Print two clean lines: It's coding time! on line 1 and No bugs here! on line 2.",
      starterCode: `# Fix or write both lines cleanly\n`,
      tests: [{ stdin: "", stdout: "It's coding time!\nNo bugs here!\n", hidden: false }],
      explainPrompt: "Why did double quotes help when printing It's coding time!?",
    },
    botCheck: {
      request: "Print Let's code! without errors.",
      botCode: `print('Let's code!')`,
      correctVerdict: "fix",
      reasons: [
        "Single quotes clash with the apostrophe in Let's — switch to double quotes.",
        "Exclamation marks are banned in Python.",
        "print needs a colon.",
      ],
      correctReasonIndex: 0,
      explanation: "Using double quotes around strings with apostrophes prevents SyntaxErrors!",
      fixedCode: `print("Let's code!")`,
    },
    hints: [
      "Does your string contain an apostrophe like It's?",
      "Wrap the whole string in double quotes \"...\" instead of single quotes.",
      'print("It\'s coding time!")\\nprint("No bugs here!")',
    ],
  },

  {
    id: "w04-boss",
    worldId: "w04",
    worldNumber: 4,
    worldTitle: "World 4: Bridge to Python",
    orderLabel: "Boss Project (4 of 4)",
    title: "Boss: Eid Greeting Card",
    concept: "print",
    estimatedMinutes: 18,
    isBoss: true,
    nextLessonId: "w05-l01",
    gameEngineTag: "Eid Card Python Studio",
    hook: "World 4 Boss! Design a neat multi-line Eid greeting card in real Python using borders and print(). Finishing this unlocks World 5: Variable Valley!",
    exampleCode: `print("**************")
print("* Eid Mubarak *")
print("**************")`,
    predict: {
      prompt: "What does print(\"*\" * 5) output in Python?",
      options: [
        { label: "*****", explanation: "Yes! Multiplying a string by 5 repeats that string 5 times!" },
        { label: "* 5", explanation: "The * operator outside quotes repeats the string." },
        { label: "Error", explanation: "String * number is a super handy Python shortcut!" },
      ],
      correctIndex: 0,
    },
    stepThrough: {
      codeLines: ['border = "=" * 12', "print(border)", 'print("Eid Mubarak!")', "print(border)"],
      frames: [
        { line: 1, variables: { border: '"============"' }, note: "Repeats = 12 times." },
        { line: 2, variables: { border: '"============"' }, note: "Prints top border.", output: "============" },
        { line: 3, variables: { border: '"============"' }, note: "Prints greeting.", output: "Eid Mubarak!" },
        { line: 4, variables: { border: '"============"' }, note: "Prints bottom border.", output: "============" },
      ],
    },
    investigateQuestions: [
      {
        prompt: "Why is storing border = \"=\" * 12 in a variable useful for a card?",
        options: [
          { label: "You can reuse the exact same border on top and bottom without retyping it", explanation: "Spot on! Changing it once updates both borders." },
          { label: "Python requires borders on every program", explanation: "Variables are just a smart way to avoid repeating yourself." },
          { label: "It prints in gold automatically", explanation: "It prints plain text cleanly." },
        ],
        correctIndex: 0,
      },
    ],
    reviewQuestions: [
      {
        prompt: "Review (W4-L3): How do you avoid a quote error in print(\"Eid's here!\")?",
        options: [
          { label: "Use double quotes on the outside", explanation: "Yes!" },
          { label: "Remove all quotes", explanation: "Strings always need outer quotes." },
          { label: "Remove the parentheses", explanation: "print() always needs parentheses." },
        ],
        correctIndex: 0,
      },
      {
        prompt: "Review (W3-L3): What does name = \"Ayesha\" do?",
        options: [
          { label: "Stores the text Ayesha inside a variable called name", explanation: "Correct!" },
          { label: "Prints Ayesha immediately", explanation: "Storing in a variable does not print until you call print()." },
          { label: "Creates a loop", explanation: "That is variable assignment." },
        ],
        correctIndex: 0,
      },
    ],
    modifyTasks: [
      {
        title: "Modify 1: Star Border",
        instruction: "Change the border to 10 stars using \"*\" * 10.",
        starterCode: `border = "-" * 10\nprint(border)`,
        tests: [{ stdin: "", stdout: "**********\n", hidden: false }],
        methodCheck: { mustUseAst: ["assign"] },
      },
      {
        title: "Modify 2: Add a Second Greeting Line",
        instruction: "Print Eid Mubarak! on line 1 and Wishing you joy! on line 2.",
        starterCode: `print("Eid Mubarak!")\n# Add second line`,
        tests: [{ stdin: "", stdout: "Eid Mubarak!\nWishing you joy!\n", hidden: false }],
      },
    ],
    makeTask: {
      goal: "Create a 3-line Eid card with a border variable: top border (\"=\" * 12), middle line Eid Mubarak!, and bottom border (\"=\" * 12).",
      starterCode: `# Build your 3-line Eid greeting card\n`,
      tests: [
        {
          stdin: "",
          stdout: "============\nEid Mubarak!\n============\n",
          hidden: false,
        },
      ],
      methodCheck: { mustUseAst: ["assign"] },
      explainPrompt: "Explain what \"=\" * 12 does in your Eid card.",
    },
    botCheck: {
      request: "Print a 3-line card with matching top and bottom borders.",
      botCode: `border = "=" * 12\nprint(border)\nprint("Eid Mubarak!")`,
      correctVerdict: "fix",
      reasons: [
        "The bot forgot to print the bottom border, so the card only has 2 lines.",
        "border cannot use =.",
        "12 is too big for Python.",
      ],
      correctReasonIndex: 0,
      explanation: "Checking the output line by line catches the missing bottom border!",
      fixedCode: `border = "=" * 12\nprint(border)\nprint("Eid Mubarak!")\nprint(border)`,
    },
    hints: [
      "Store border = \"=\" * 12 on line 1.",
      "Call print(border) before and after print(\"Eid Mubarak!\").",
      'border = "=" * 12\\nprint(border)\\nprint("Eid Mubarak!")\\nprint(border)',
    ],
  },
];
