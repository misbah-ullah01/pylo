import type { Lecture } from "../lectureTypes";

/** Robot Village, Loop Jungle and the if lessons of Choice Castle. */
export const EARLY_LECTURES: Record<string, Lecture> = {
  "w01-l01": {
    question: "What does a computer actually do with your instructions?",
    whyNow:
      "This comes first because everything later is a change to it. Loops repeat instructions, decisions skip them, functions store them. None of that makes sense until you know what happens to plain instructions. We use a robot and blocks instead of typing, so that a spelling slip can't hide the idea.",
    scenes: [
      {
        title: "A computer is fast, but it never guesses",
        text: [
          "Ask a friend to make chai and they fill in the gaps. They know the water goes in the pot before the stove goes on. You never had to say it.",
          "A computer has no idea what you meant. It has only what you wrote. If you skip a step, the step does not happen. That sounds like a weakness, but it is why computers are useful: the same instructions give the same result every single time.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Told to a friend", body: "Make chai, please." },
          right: { title: "Told to a computer", body: "Fill pot with water\nTurn on stove\nWait until boiling\nAdd tea leaves" },
        },
      },
      {
        title: "A program is a list, read from the top",
        text: [
          "A **program** is an ordered list of exact instructions. The computer does line 1, finishes it, then does line 2, and keeps going until the list ends. Programmers call this order the **sequence**.",
          "Press play and watch the robot. It does not look ahead to see where the flag is. It only knows the one instruction it is doing right now.",
        ],
        visual: { kind: "robot", size: 4, start: [0, 1, 0], program: "FFF", goal: "3,1" },
        check: {
          q: "The robot is on square 0. It runs Forward, Forward. It has one more Forward left to do. Where is it right now?",
          options: [
            ["Square 2", "Yes. Two instructions are finished, so it has moved two squares."],
            ["Square 3", "That is where it will be after the last Forward. It has not run that one yet."],
          ],
          answer: 0,
        },
      },
      {
        title: "Build your first program with blocks",
        text: [
          "Now it is your turn. A **block** is one instruction. Blocks snap together under each other like puzzle pieces, and they run from the top down.",
          "Press **Run**. The words in the blocks appear below. Then open the **Say** drawer, drag out another print block, snap it on at the bottom and click its text to change it. To throw a block away, drop it in the bin.",
          "Every block is also one line of real Python. Open **See it in Python** under the blocks to look. You don't have to type any of it yet.",
        ],
        visual: {
          kind: "code",
          code: "print(\"Salam!\")\nprint(\"I am Pip\")",
          notes: ["The top block runs first.", "Then the one below it."],
          output: "Salam!\nI am Pip",
        },
        check: {
          q: "What appears first when you run these blocks?",
          code: "print(\"Ready\")\nprint(\"Steady\")\nprint(\"Go!\")",
          options: [
            ["Ready", "Yes. The top block always runs first."],
            ["Go!", "That one is at the bottom, so it runs last."],
            ["All three at the same moment", "It is very quick, but it is still one block at a time."],
          ],
          answer: 0,
        },
      },
      {
        title: "Change the order and you change the program",
        text: [
          "Shoes then socks uses the same two steps as socks then shoes. Only one of them works.",
          "Programs are the same. These two blocks put words on the screen. Run them, then drag them into the other order and run them again.",
          "In the tasks you will also see a grey **note** block. It is a message for you, and the computer skips it. In Python a note starts with `#`.",
        ],
        visual: {
          kind: "code",
          code: 'print("Put on socks")\nprint("Put on shoes")',
          notes: ["Runs first, because it is the top line.", "Waits until line 1 has finished."],
          output: "Put on socks\nPut on shoes",
        },
      },
    ],
    myth: {
      wrong: "The computer works out what I'm trying to do.",
      right: "It does exactly what the lines say, in order. When the result is odd, the lines were odd.",
    },
    realLife:
      "A washing machine runs a program: fill, wash, drain, spin. If spin came before drain, you would have a flood.",
    recap: [
      "A program is an ordered list of exact instructions.",
      "The computer runs one line at a time, from the top.",
      "Same lines in a different order is a different program.",
    ],
  },

  "w01-l02": {
    question: "Why doesn't turning move the robot?",
    whyNow:
      "Last lesson the robot only walked straight, so there was only one thing to track: its square. Turning adds a second thing: the way it faces. Programmers often have to keep two facts in mind at once, so we practise it here where you can see it.",
    scenes: [
      {
        title: "The robot remembers two things",
        text: [
          "At any moment the robot has a **position** (which square) and a **direction** (which way it faces). Each instruction changes only one of them.",
          "Forward changes the position. Turn Left and Turn Right change the direction. Stand up and try it: turn right on the spot. You face a new way, but your feet are in the same place.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Forward", body: "Square: changes\nFacing: stays the same" },
          right: { title: "Turn Right", body: "Square: stays the same\nFacing: changes" },
        },
      },
      {
        title: "Right means the robot's right",
        text: [
          "When the robot faces East and turns right, it faces South. Turn right again and it faces West. This is the direction clock hands move.",
          "The tricky part is that right depends on the robot, not on you. If it is walking towards you, its right is on your left. When you are unsure, turn your head (or your whole body) to match the robot.",
        ],
        visual: { kind: "robot", size: 4, start: [1, 0, 0], program: "RFF", goal: "1,2" },
        check: {
          q: "The robot faces South. It turns right. Which way does it face?",
          options: [
            ["West", "Yes. East, South, West, North is the order for right turns."],
            ["East", "That is a left turn from South. Imagine standing with your back to North, then turn right."],
          ],
          answer: 0,
        },
      },
      {
        title: "Draw a corner with blocks",
        text: [
          "Here is the same idea with a pen. The arrow on the canvas is a robot that draws a line wherever it walks. **Move forward 60** walks 60 small steps. **Turn right 90** turns it on the spot, and 90 degrees is a square corner.",
          "Run it and look: the turn draws nothing. Then change 90 to 45, or add more blocks from the **Draw** drawer.",
        ],
        visual: {
          kind: "code",
          code: "import turtle\nturtle.forward(60)\nturtle.right(90)\nturtle.forward(60)",
          notes: ["Get the drawing robot ready.", "Draws the first line.", "Turns. No line appears.", "Draws the second line, going down."],
        },
        check: {
          q: "How many lines does this program draw?",
          code: "import turtle\nturtle.forward(60)\nturtle.right(90)\nturtle.right(90)\nturtle.forward(60)",
          options: [
            ["2, one on top of the other", "Yes. Two right turns make it face backwards, so it walks back over the same line."],
            ["4", "Turns don't draw anything. Only the two forward blocks do."],
          ],
          answer: 0,
        },
      },
      {
        title: "A corner takes three instructions",
        text: [
          "To go around a corner you walk up to it, turn, then walk away from it. Beginners often forget the last part, because in real life we turn and step together without noticing.",
          "When you plan a route, say it out loud: walk, turn, walk.",
        ],
        visual: { kind: "flow", steps: ["Forward to the corner", "Turn on the spot", "Forward away from it"] },
      },
    ],
    myth: {
      wrong: "Turn Right moves the robot one square to the right.",
      right: "Turning only changes the direction. You need a Forward afterwards to move.",
    },
    realLife:
      "Map apps track the same two facts about you: where you are, and which way your phone is pointing. That is why the blue arrow spins while you stand still.",
    recap: [
      "The robot has a position and a direction.",
      "Forward changes the first. Turns change the second.",
      "Left and right are the robot's, not yours.",
    ],
  },

  "w01-l03": {
    question: "What do programmers do when it goes wrong?",
    whyNow:
      "You now know enough instructions to make mistakes with them. That is the best time to learn debugging, because programs are still short enough to check every step. People who learn this late tend to delete everything and start again, which gets very slow once programs grow.",
    scenes: [
      {
        title: "Bugs are normal",
        text: [
          "A **bug** is a mistake in a program. Finding and fixing it is **debugging**. Professional programmers spend a large part of their day doing it, so a bug is not a sign that you are bad at this.",
          "What separates a good programmer is that they do not guess. They look for the exact step where things first went wrong.",
        ],
        visual: { kind: "flow", steps: ["Run it", "Find the first wrong step", "Change one thing"], loopBack: "Run it again" },
      },
      {
        title: "Look for the first wrong step",
        text: [
          "Watch this robot. It crashes on its second Forward. The Turn Right after that never even runs.",
          "Everything after the first mistake is unreliable, so there is no point studying it yet. Fix the earliest problem, run again, and see what is left.",
        ],
        visual: { kind: "robot", size: 4, start: [0, 1, 0], program: "FFRF", rocks: ["2,1"], goal: "1,2" },
        check: {
          q: "A ten-step program goes wrong at step 4. Which steps do you already trust?",
          options: [
            ["Steps 1 to 3", "Right. They ran correctly, so leave them alone."],
            ["Steps 5 to 10", "Those come after the mistake, so you don't know yet whether they are any good."],
            ["None of them", "Steps 1 to 3 did their job. Throwing them away means doing that work twice."],
          ],
          answer: 0,
        },
      },
      {
        title: "Repair in place, one change at a time",
        text: [
          "Put the fix exactly where the mistake was. Adding a new step at the end does not help if the robot hits the rock at step 2.",
          "Change one thing, then run it. If you change three things and it works, you will not know which one mattered. If it gets worse, you will not know that either.",
        ],
      },
      {
        title: "Mend a drawing",
        text: [
          "This program should draw one line across and then one line **down**. Run it. The second line goes up instead.",
          "Find the first wrong block and change only that one. You can drag the right block out of the **Draw** drawer and put it in its place.",
        ],
        visual: {
          kind: "code",
          code: "import turtle\nturtle.forward(70)\nturtle.left(90)\nturtle.forward(70)",
          notes: ["Get the drawing robot ready.", "This line is fine.", "Here is the first wrong step. It should turn right.", "This only looks wrong because of the step before it."],
        },
        check: {
          q: "Someone fixed it by deleting all the blocks and starting again. What is the problem with that?",
          options: [
            ["They also threw away the parts that worked", "Yes. Two of the three blocks were already right."],
            ["There is no problem", "It can work for three blocks. With thirty, you would lose a lot of good work."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "If my program breaks, I should start over.",
      right: "Most of it probably works. Find the first wrong step and fix only that.",
    },
    realLife:
      "A mechanic does not replace the whole engine because a car won't start. They test the battery, then the fuel, then the starter, one at a time.",
    recap: [
      "A bug is a mistake. Everybody makes them.",
      "Find the first step that goes wrong.",
      "Fix that spot, change one thing, run again.",
    ],
  },

  "w01-boss": {
    question: "How do you solve a problem that is too big to see all at once?",
    whyNow:
      "There is no new instruction here. The board is just bigger, so you can no longer hold the whole route in your head. A boss lesson checks that you can combine sequence, turning and debugging without being told which one to use.",
    scenes: [
      {
        title: "Cut the big route into short ones",
        text: [
          "A 6 by 6 board with rocks looks like one hard problem. It is really several easy ones joined together: reach this gap, then that corner, then the flag.",
          "Pick a safe square part of the way there. Get the robot to that square first and forget the rest for now.",
        ],
        visual: { kind: "flow", steps: ["Reach a safe square", "Test it", "Plan the next stretch"], loopBack: "Until you reach the flag" },
      },
      {
        title: "Test before you add more",
        text: [
          "If you write fourteen steps and then run them, a mistake could be anywhere in fourteen places. If you test after every four steps, it can only be in the last four.",
          "This robot takes the first stretch only: along the top, then down through a gap. Once that works, it never needs checking again.",
        ],
        visual: { kind: "robot", size: 6, start: [0, 0, 0], program: "FFRFLF", rocks: ["3,0", "1,1", "2,2", "3,2", "4,1"], goal: "3,1" },
        check: {
          q: "You tested 4 steps and they worked. You add 4 more and it crashes. Where do you look first?",
          options: [
            ["In the 4 new steps", "Yes. The old ones already passed their test."],
            ["In all 8 steps", "You could, but the first 4 have already shown they work."],
          ],
          answer: 0,
        },
      },
      {
        title: "A big job in small parts",
        text: [
          "A square looks like a lot of blocks. But it is one small part made four times: walk one side, turn the corner.",
          "Two sides are done. Run it, then add the other two sides, one pair of blocks at a time. Test after each pair.",
          "Doing the same thing again and again gets a little boring. Remember that feeling. Later in the course you will meet a block that does the repeating for you.",
        ],
        visual: {
          kind: "code",
          code: "import turtle\nturtle.forward(80)\nturtle.right(90)\nturtle.forward(80)\nturtle.right(90)",
          notes: ["Get the drawing robot ready.", "Side one.", "Corner.", "Side two.", "Corner. Now it is your turn."],
        },
      },
    ],
    myth: {
      wrong: "Good programmers write the whole thing in one go.",
      right: "They write a little, run it, and write a little more.",
    },
    realLife:
      "Builders finish and check the foundation before they put up walls. Finding a crack later costs far more.",
    recap: [
      "Split a big problem into short stretches.",
      "Test each stretch before adding the next.",
      "New bugs are nearly always in the newest steps.",
    ],
  },

  "w02-l01": {
    question: "How do you spot work a computer should be repeating for you?",
    whyNow:
      "In Robot Village your routes got long, and since then you have typed the same line several times in a row more than once. That boredom is a clue: you were repeating yourself. Before you learn the Repeat block, you need to see what is worth putting inside it. A loop is only as good as the pattern you noticed.",
    scenes: [
      {
        title: "A pattern is the smallest part that repeats",
        text: [
          "Think of the border on a painted truck: flower, diamond, flower, diamond. The painter does not plan forty separate shapes. They plan one pair and repeat it.",
          "In code, the piece that repeats is called the **pattern**. You want the smallest piece that, repeated, rebuilds the whole thing.",
        ],
        visual: {
          kind: "compare",
          left: { title: "The whole path", body: "Forward, Right, Forward, Left,\nForward, Right, Forward, Left,\nForward, Right, Forward, Left" },
          right: { title: "The pattern", body: "Forward, Right, Forward, Left\n\n3 times" },
        },
      },
      {
        title: "Test your pattern by joining the copies",
        text: [
          "It is easy to choose a piece that is nearly right. To check, write it out again and again and compare with the original.",
          "This staircase uses one stair, three times. Notice how the robot faces East again at the end of every stair. If it did not, the second copy would head off in the wrong direction.",
        ],
        visual: { kind: "robot", size: 4, start: [0, 0, 0], program: "FRFLFRFLFRFL", goal: "3,3" },
        check: {
          q: "What is the smallest repeating piece in: clap, clap, stamp, clap, clap, stamp?",
          options: [
            ["clap, clap, stamp", "Yes. Two copies give you the whole thing."],
            ["clap", "Repeating clap never gives you a stamp."],
            ["All six moves", "That works once, but there is a smaller piece inside it."],
          ],
          answer: 0,
        },
      },
      {
        title: "Every loop needs two answers",
        text: [
          "Once you see a pattern, ask two questions. **What** repeats? **How many times**? Those two answers are everything a loop needs.",
          "Here is how Python writes them. The number goes in `range( )`. Then comes a colon, and the part that repeats is pushed in by four spaces, just like the lines under an `if`.",
        ],
        visual: {
          kind: "code",
          code: 'for step in range(3):\n    print("Forward, Turn")',
          notes: ["How many times: 3.", "What repeats: this line, because it is pushed in."],
          output: "Forward, Turn\nForward, Turn\nForward, Turn",
        },
      },
    ],
    myth: {
      wrong: "Any piece I see twice is the pattern.",
      right: "Copies of it, joined end to end, must rebuild the whole thing exactly.",
    },
    realLife:
      "Songs, tile floors, football drills and weekly timetables are all built from a small piece and a count.",
    recap: [
      "Look for the smallest piece that rebuilds the whole.",
      "Check it by joining the copies together.",
      "A loop needs two answers: what, and how many times.",
    ],
  },

  "w02-l02": {
    question: "How can four instructions become one?",
    whyNow:
      "You can now see patterns, so it is time for the tool that uses them. Like if, it controls the lines inside it. But it runs them again and again. That is a big step, so this lesson uses the simplest possible pattern: one block, repeated.",
    scenes: [
      {
        title: "Copying works, until it has to change",
        text: [
          "You could water four plants by writing the same line four times. It would work. Now imagine four hundred plants, or finding out that the message has a spelling mistake in it.",
          "With copies you must fix every one. With a loop you write it once and fix it once. That is the real reason loops matter. Saving typing is just a bonus.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Four copies", body: 'print("Water plant")\nprint("Water plant")\nprint("Water plant")\nprint("Water plant")' },
          right: { title: "One loop", body: 'for i in range(4):\n    print("Water plant")' },
        },
      },
      {
        title: "What the computer does inside a loop",
        text: [
          "A loop is a question asked over and over: have I done this enough times? If not, run the inside again. If so, carry on below.",
          "Each trip through the inside is called a **pass**. A Repeat 3 has three passes.",
        ],
        visual: { kind: "flow", steps: ["Enough passes yet?", "No: run the inside", "Count one more pass"], loopBack: "Ask again" },
        check: {
          q: "Repeat 3 has Forward and Forward inside it. How many squares does the robot move?",
          options: [
            ["6", "Yes. Two squares each pass, for three passes."],
            ["3", "3 is the number of passes. Each pass moves two squares."],
            ["5", "The numbers multiply, they don't add: 2 squares, 3 times."],
          ],
          answer: 0,
        },
      },
      {
        title: "Python counts the passes from 0",
        text: [
          "Python gives you a counter for free. Here it is called `i`. On the first pass it holds 0, then 1, then 2.",
          "People count from 1, so to print a friendly number we show `i + 1`. You will meet counting from 0 many times, and it will soon feel ordinary.",
        ],
        visual: {
          kind: "code",
          code: 'for i in range(4):\n    print("Watering plant", i + 1)',
          notes: ["i will be 0, then 1, 2 and 3.", "Adds 1 so people see 1, 2, 3, 4."],
          output: "Watering plant 1\nWatering plant 2\nWatering plant 3\nWatering plant 4",
        },
      },
    ],
    myth: {
      wrong: "A loop makes the computer do less work.",
      right: "The computer does the same work. The loop makes less work for you, and leaves fewer places for mistakes.",
    },
    realLife:
      "A phone alarm set for every weekday is a loop. You set it once and it runs five times a week.",
    recap: [
      "A loop runs its inside again and again.",
      "One trip through is called a pass.",
      "One copy to write means one copy to fix.",
    ],
  },

  "w02-l03": {
    question: "Which steps belong in the loop, and which don't?",
    whyNow:
      "Last lesson everything went inside the loop. Real tasks nearly always have something that should happen only once, before or after. In Python the only thing that shows the difference is a few spaces, and those spaces cause more beginner bugs than anything else. So they get a lesson of their own.",
    scenes: [
      {
        title: "Each time, or just once?",
        text: [
          "At a wedding, you greet each guest at the door. You serve dinner once, after everybody has arrived. Nobody serves dinner after every greeting.",
          "For each step in your plan, ask: should this happen **every time** or **once**? Every time goes inside. Once goes outside.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Every time (inside)", body: "Greet a guest" },
          right: { title: "Once (outside)", body: "Serve dinner" },
        },
      },
      {
        title: "In Python, spaces draw the box",
        text: [
          "A Repeat block has walls you can see. Python has no walls. It uses **indentation**, as you saw with `if`: four spaces at the start of a line mean \"I am inside\".",
          "When a line goes back to the left edge, the loop is over. The last line below waits for all three passes to finish.",
        ],
        visual: {
          kind: "code",
          code: 'for i in range(3):\n    print("Clap!")\nprint("Take a bow!")',
          notes: ["Starts the loop.", "Pushed in, so it is inside: runs 3 times.", "Back at the left edge, so it is outside: runs once."],
          output: "Clap!\nClap!\nClap!\nTake a bow!",
        },
        check: {
          q: "How many times does Bye appear?",
          code: "for i in range(3):\n    print(\"Hello\")\nprint(\"Bye\")",
          options: [
            ["Once", "Yes. Bye is outside the loop, so it waits until the loop is over."],
            ["Three times", "Only what is inside the loop repeats."],
          ],
          answer: 0,
        },
      },
      {
        title: "Same words, different spaces",
        text: [
          "Now the last line is pushed in as well. Nothing else changed. Work out what will print before you reveal it.",
        ],
        visual: {
          kind: "code",
          code: 'for i in range(2):\n    print("Clap!")\n    print("Take a bow!")',
          notes: ["Two passes.", "Inside.", "Now inside too, so it runs on every pass."],
          output: "Clap!\nTake a bow!\nClap!\nTake a bow!",
        },
        check: {
          q: "You want to add up five prices, then print the bill. Where does printing the bill go?",
          options: [
            ["Outside, after the loop", "Yes. One bill, once all the adding is finished."],
            ["Inside the loop", "Then you would print a half-finished bill five times."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "Spaces are only there to make code look tidy.",
      right: "In Python, spaces at the start of a line decide what is inside a loop. They change what the program does.",
    },
    realLife:
      "Recipes say \"for each roti: roll, cook, flip\", and then \"serve hot\". You know which steps repeat without being told. A computer has to be told.",
    recap: [
      "Every time goes inside. Once goes outside.",
      "Four spaces at the start means inside the loop.",
      "Moving back to the left edge ends the loop.",
    ],
  },

  "w02-l04": {
    question: "Why do loops so often stop one too early?",
    whyNow:
      "You debugged routes in World 1. Loops bring their own kind of bug: the program runs perfectly happily and gives an answer that is very slightly wrong. You need to know how loops count before the next worlds rely on them.",
    scenes: [
      {
        title: "The two ways a loop goes wrong",
        text: [
          "When a loop misbehaves, check two things. Is the **count** right? Is the right thing **inside**? Nearly every loop bug is one of those.",
          "You studied inside and outside last time, so today is about the count.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Wrong count", body: "Repeat 3 for a square\n\nOne side is missing" },
          right: { title: "Wrong inside", body: "Turn is outside the loop\n\nWalks straight, turns once" },
        },
      },
      {
        title: "range stops before the last number",
        text: [
          "`range(1, 5)` starts **at** 1 and stops **before** 5. You get 1, 2, 3, 4. The second number is a wall, and the loop never touches it.",
          "There is a good reason for this odd rule. `range(5)` starts at 0, so it gives 0, 1, 2, 3, 4, which is exactly five numbers. If it included the 5, asking for 5 would give you 6.",
        ],
        visual: {
          kind: "code",
          code: 'for n in range(1, 5):\n    print("Step", n)',
          notes: ["Start at 1. Stop before 5.", "Runs with n as 1, 2, 3 and 4."],
          output: "Step 1\nStep 2\nStep 3\nStep 4",
        },
        check: {
          q: "You want 1, 2, 3, 4, 5, 6. What do you write?",
          options: [
            ["range(1, 7)", "Yes. The wall goes one past the last number you want."],
            ["range(1, 6)", "This stops before 6, so you lose the last number."],
            ["range(6)", "Right amount of numbers, but it gives 0 to 5."],
          ],
          answer: 0,
        },
      },
      {
        title: "Steps can be bigger than 1",
        text: [
          "A third number sets the size of the step. `range(2, 9, 2)` goes up in twos. The wall rule still applies.",
          "To check any range quickly, ignore the middle. Look at the **first** number it gives and the **last** one. If the two ends are right, the middle almost always is too.",
        ],
        visual: {
          kind: "code",
          code: "for n in range(2, 9, 2):\n    print(n)",
          notes: ["Start at 2, stop before 9, go up by 2.", ""],
          output: "2\n4\n6\n8",
        },
      },
    ],
    myth: {
      wrong: "range(1, 5) counts from 1 to 5.",
      right: "It counts from 1 up to, but not including, 5.",
    },
    realLife:
      "If you put a fence post at every metre along a 10-metre fence, you need 11 posts. Builders call this the fence-post problem, and programmers borrowed the name.",
    recap: [
      "Check the count, then check what is inside.",
      "range stops before its second number.",
      "Test a loop by checking its first and last values.",
    ],
  },

  "w02-boss": {
    question: "What makes one correct program better than another?",
    whyNow:
      "Up to now, reaching the flag was enough. Here you also have a block limit. It forces you to find the pattern, choose the count, and decide what stays outside. Those are the three loop skills from this world, used together for the first time.",
    scenes: [
      {
        title: "Short because it is understood",
        text: [
          "Two programs can water the same garden. One has twelve steps, one has five. The short one is better, but not because it is short. It is better because it shows that the writer saw the pattern.",
          "Someone reading `range(4)` straight away thinks \"four sides\". Someone reading twelve separate steps has to work it out.",
        ],
        visual: { kind: "robot", size: 4, start: [0, 0, 0], program: "FFRFFRFFRFFR" },
      },
      {
        title: "From a job to a loop",
        text: [
          "Start by doing **one** round by hand: walk along one side, then turn. Now look at the robot. Is it ready to do exactly the same thing again? If so, wrap that round in a loop.",
          "Anything that happens once, such as announcing that the garden is ready, goes after the loop.",
        ],
        visual: { kind: "flow", steps: ["Do one round by hand", "Check it can repeat", "Wrap it in a loop", "Add the once-only steps"] },
        check: {
          q: "One round is Forward, Forward. Why does repeating it 4 times not make a square?",
          options: [
            ["There is no turn in the round", "Exactly. Each round must leave the robot facing along the next side."],
            ["4 is the wrong count", "A square does have 4 sides. Look at what is inside the round."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "Fewer lines always means better code.",
      right: "Clearer code is better. Loops often make it shorter and clearer at once.",
    },
    realLife:
      "Knitting patterns say \"repeat rows 1 to 4, ten times\". Writing out all forty rows would be longer and harder to follow.",
    recap: [
      "Work out one round before writing the loop.",
      "A round must leave things ready for the next round.",
      "Aim for clear. Short usually follows.",
    ],
  },

  "w03-l01": {
    question: "How can a program react to something it doesn't know yet?",
    whyNow:
      "You can now ask Python a question and get True or False back. So far you only printed the answer. Now the program will act on it. This is also the first time some lines belong to another line, so we look closely at how Python shows that.",
    scenes: [
      {
        title: "Computers ask yes or no questions",
        text: [
          "Is there a rock ahead? Is the gate open? Do you have a ticket? Each of these has only two possible answers.",
          "You know the two answers already: `True` and `False`, with capital letters and no quotes. This type is `bool`, short for **Boolean**. It is named after George Boole, who worked out the maths of true and false in the 1800s.",
        ],
        visual: {
          kind: "boxes",
          boxes: [
            { name: "rock_ahead", value: "True", note: "yes" },
            { name: "gate_open", value: "False", note: "no" },
          ],
        },
      },
      {
        title: "if means: only when it's True",
        text: [
          "An `if` checks a Boolean. If it is `True`, the pushed-in lines run. If it is `False`, they are skipped as if they were not there.",
          "Two marks matter. The **colon** `:` at the end of the `if` line says: what belongs to me comes next. The **four spaces** in front of the next line say: I am inside. A line back at the left edge is outside again.",
        ],
        visual: {
          kind: "code",
          code: 'gate_open = False\nif gate_open:\n    print("Walk in")\nprint("Done")',
          notes: ["The gate is closed.", "Checks the value. It is False.", "Skipped.", "Not pushed in, so it always runs."],
          output: "Done",
        },
        check: {
          q: "Change line 1 to gate_open = True. What prints?",
          options: [
            ["Walk in, then Done", "Yes. The inside runs, and then the program carries on."],
            ["Only Walk in", "Done is outside the if, so it prints either way."],
          ],
          answer: 0,
        },
      },
      {
        title: "Forget the spaces and Python stops",
        text: [
          "If you forget the four spaces, Python can't tell what belongs to the `if`. You get an `IndentationError`. Indentation is the word for those spaces.",
          "The question can also be a comparison, written straight into the `if`.",
        ],
        visual: {
          kind: "code",
          code: "keys = 1\nif keys == 1:\n    print(\"Door unlocked!\")\n    print(\"Come in\")\nprint(\"Bye\")",
          notes: ["", "Is it exactly 1? True.", "Inside.", "Also inside. You can have as many lines as you like.", "Outside, so it always runs."],
          output: "Door unlocked!\nCome in\nBye",
        },
        check: {
          q: "keys is 0. What prints?",
          options: [
            ["Only Bye", "Yes. Both inside lines are skipped."],
            ["Come in, then Bye", "Come in has four spaces too, so it is inside and gets skipped."],
          ],
          answer: 0,
        },
      },
      {
        title: "Why check instead of counting steps?",
        text: [
          "If you know where the rock is, you can plan around it. If the rock might move, a fixed plan breaks.",
          "A program that checks ahead works on **many** boards, including ones you have never seen. That is the power you gain in this world.",
        ],
        visual: { kind: "flow", steps: ["Is there a rock ahead?", "True: turn", "Then step forward"], loopBack: "Check again" },
      },
    ],
    myth: {
      wrong: "If the answer is False, the program stops.",
      right: "Only the pushed-in lines are skipped. The program carries on below them.",
    },
    realLife:
      "An automatic door asks one question all day long: is someone standing here? True opens it. False leaves it shut.",
    recap: [
      "A Boolean is either True or False.",
      "if runs its inside only when the answer is True.",
      "Checking lets one program handle many situations.",
    ],
  },

  "w03-l02": {
    question: "What should happen when the answer is no?",
    whyNow:
      "With if alone, a False answer means silence. Often you want something else to happen instead. else fills that gap. It comes straight after if because it cannot exist without one.",
    scenes: [
      {
        title: "A fork in the road",
        text: [
          "When the road splits, you take one side. You can't take both, and you can't stay where you are.",
          "`if` and `else` make that kind of fork. The question is asked once. `True` goes one way and `False` goes the other.",
        ],
        visual: {
          kind: "compare",
          left: { title: "raining is True", body: "Take an umbrella" },
          right: { title: "raining is False", body: "Wear sunglasses" },
        },
      },
      {
        title: "Exactly one side runs",
        text: [
          "Notice that `else` has no question of its own. It means \"in every other case\". Both `if` and `else` sit at the same left edge, because they are two halves of one decision.",
        ],
        visual: {
          kind: "code",
          code: 'raining = False\nif raining:\n    print("Take an umbrella")\nelse:\n    print("Wear sunglasses")',
          notes: ["The answer for today.", "Is it True? No.", "Skipped.", "So we come here instead.", "Runs."],
          output: "Wear sunglasses",
        },
        check: {
          q: "Could a program with this if and else ever print both messages?",
          options: [
            ["No, one side runs and the other is skipped", "Right. raining can't be True and False at once."],
            ["Yes, if it is raining a little", "The computer only knows True or False. There is no \"a little\"."],
          ],
          answer: 0,
        },
      },
      {
        title: "Do you need an else at all?",
        text: [
          "Ask yourself what should happen when the answer is no. If the honest reply is \"nothing\", use `if` alone.",
          "If someone is left waiting with no reply, add an `else`. A locked gate that says nothing just looks broken.",
        ],
      },
    ],
    myth: {
      wrong: "else needs its own question.",
      right: "else catches everything the if did not. It never has a condition.",
    },
    realLife:
      "A cash machine checks your PIN. Correct shows your account. Otherwise it says the PIN is wrong. It never does both.",
    recap: [
      "if and else make a two-way fork.",
      "Exactly one side runs.",
      "else means \"in every other case\" and has no question.",
    ],
  },

  "w03-boss": {
    question: "How do you turn a rule in words into a rule a computer can follow?",
    whyNow:
      "You have three pieces now: a stored value, a comparison, and a fork that chooses. The castle guard needs all of them. The hard part is no longer the typing. It is deciding exactly what the rule should be.",
    scenes: [
      {
        title: "Words hide details",
        text: [
          "\"Only people with enough stars may enter.\" How many is enough? Does exactly enough count?",
          "People shrug at questions like these. A program cannot. Writing a rule for a computer means finding the vague words and replacing them with numbers.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Vague", body: "Enough stars" },
          right: { title: "Exact", body: "stars >= 2" },
        },
      },
      {
        title: "The edge is where mistakes live",
        text: [
          "`stars > 2` means **more than** 2. `stars >= 2` means **2 or more**. They agree about 1 and they agree about 5. They disagree only about exactly 2.",
          "So always test the number on the edge. Testing only 0 and 100 would never show you the difference.",
        ],
        visual: {
          kind: "code",
          code: "stars = 2\nprint(stars > 2)\nprint(stars >= 2)",
          notes: ["Exactly on the edge.", "Is 2 more than 2? No.", "Is 2 at least 2? Yes."],
          output: "False\nTrue",
        },
        check: {
          q: "A ride is for children aged 10 and over. Which age tells you most about whether the rule is right?",
          options: [
            ["10", "Yes. Only the edge shows whether you wrote > or >=."],
            ["40", "Both > 10 and >= 10 say yes to 40, so it can't show a mistake."],
            ["3", "Both versions say no to 3, so it can't show a mistake."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "If my rule works for a few values, it is right.",
      right: "Try the value exactly on the edge. That is where rules usually fail.",
    },
    realLife:
      "\"Free delivery over Rs 1000.\" Is an order of exactly Rs 1000 free? A programmer had to decide, and somebody's bill depends on it.",
    recap: [
      "Replace vague words with exact numbers.",
      "> leaves the edge out. >= keeps it in.",
      "Test the value on the edge every time.",
    ],
  },
};
