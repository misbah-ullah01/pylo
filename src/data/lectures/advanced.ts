import type { Lecture } from "../lectureTypes";

/** Worlds 11 to 13: working with AI, data and machine learning. */
export const ADVANCED_LECTURES: Record<string, Lecture> = {
  "w11-l01": {
    question: "How can an AI write code without knowing whether it works?",
    whyNow:
      "You have built a full game by yourself. That is why AI comes now and not earlier. A helper that writes code is useful only to someone who can read it, test it and say no. Before today you would have had to trust it.",
    scenes: [
      {
        title: "It continues patterns",
        text: [
          "An AI helper learned from a huge amount of text and code. When you ask for something, it produces what **usually** comes next in writing like that.",
          "Often this is exactly right, because common problems have common answers. But \"usual\" and \"correct\" are not the same thing.",
        ],
        visual: { kind: "flow", steps: ["You ask", "It predicts likely code", "You read and test", "You decide"] },
      },
      {
        title: "Confident is not the same as correct",
        text: [
          "A nervous person sounds unsure when they are guessing. An AI may sound equally certain when it is right and when it is wrong. So its tone tells you nothing.",
          "Look at this answer. It is neat, it runs, and it is wrong for one number.",
        ],
        visual: {
          kind: "code",
          code: "def is_positive(n):\n    return n >= 0\n\nprint(is_positive(5))\nprint(is_positive(-3))\nprint(is_positive(0))",
          notes: ["", "Looks fine at a glance.", "", "Correct.", "Correct.", "Wrong: zero is not positive."],
          output: "True\nFalse\nTrue",
        },
        check: {
          q: "Which test found the mistake?",
          options: [
            ["The one on the edge, 0", "Yes. The same habit from the castle guard catches an AI."],
            ["The one with 5", "5 gives the right answer, so it hides the problem."],
          ],
          answer: 0,
        },
      },
      {
        title: "The one rule",
        text: [
          "**Don't keep code you can't explain.** If someone asks what line 2 does, you should have an answer.",
          "This isn't about fairness. When the code breaks next week, you will be the one fixing it, and you can't fix what you don't understand.",
        ],
      },
    ],
    myth: {
      wrong: "The AI checked its code before showing it to me.",
      right: "It may not have run it at all. Checking is your job.",
    },
    realLife:
      "Predictive text on your phone suggests the next likely word. It is often right, and sometimes very funny. An AI helper is far more capable, but you still read before you send.",
    recap: [
      "AI produces likely code, not guaranteed code.",
      "Its confidence is not evidence.",
      "Never keep code you can't explain.",
    ],
  },

  "w11-l02": {
    question: "Why did the AI build the wrong thing?",
    whyNow:
      "In lesson one of this course you learned that a computer does what you say, not what you mean. An AI fills gaps with guesses, which is a new kind of trouble. You can write exact rules now, so you are ready to write exact requests.",
    scenes: [
      {
        title: "Every gap gets filled with a guess",
        text: [
          "\"Write a discount function.\" How much? For which orders? What comes out? The AI will not stop to ask. It will pick something reasonable, and it won't tell you that it did.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Vague", body: "Make a discount function" },
          right: { title: "Clear", body: "Write final_price(p).\np is a whole number of rupees.\nIf p is 1000 or more, take off 10%.\nOtherwise return p unchanged.\nExample: 1000 gives 900." },
        },
      },
      {
        title: "Five parts of a good request",
        text: [
          "**Goal**: what is it for? **Input**: what goes in, and of what type? **Output**: what comes back? **Rules**: what are the exact conditions? **Example**: one input with its right answer.",
          "This is the plan you made for the mango shop, plus rules and an example. A request to an AI is a plan written for someone else.",
        ],
        visual: { kind: "flow", steps: ["Goal", "Input", "Output", "Rules", "Example"] },
      },
      {
        title: "Put your example on the edge",
        text: [
          "An example does two jobs. It clears up any doubt in your words, and it gives you a test to run when the code comes back.",
          "Choose it well. \"5000 gives 4500\" doesn't show what happens at exactly 1000. \"1000 gives 900\" does.",
        ],
        visual: {
          kind: "code",
          code: "def final_price(p):\n    if p >= 1000:\n        return int(p * 0.9)\n    return p\n\nprint(final_price(1000))\nprint(final_price(999))",
          notes: ["", "The rule said 1000 or more.", "Take off 10%.", "", "", "Your example, now a test.", "Just below the edge."],
          output: "900\n999",
        },
        check: {
          q: "You ask for free shipping on orders of 500 or more. Which example helps most?",
          options: [
            ["500 costs 0", "Yes. It settles what happens exactly on the edge."],
            ["2000 costs 0", "True, but \"more than 500\" would also give that, so the doubt remains."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "There are magic words that make an AI work better.",
      right: "Clear goals, exact rules and a good example do the work.",
    },
    realLife:
      "Tell a tailor \"make it look nice\" and you take your chances. Give measurements and a picture, and you get the shirt you wanted.",
    recap: [
      "Whatever you leave out will be guessed.",
      "Goal, input, output, rules, example.",
      "Choose an example that sits on the edge.",
    ],
  },

  "w11-l03": {
    question: "Why read code when you could just run it?",
    whyNow:
      "You have predicted what programs do in every lesson of this course. It may have felt like a warm-up. It was training for this moment: reading code that somebody else wrote and catching the mistake before it does any harm.",
    scenes: [
      {
        title: "Running shows one result",
        text: [
          "Run a program and you learn what it did **once**, with one input. Read it and you learn what it does with **any** input.",
          "Reading is also safer. Some programs delete files or send messages, and by the time you have run them it is too late.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Running", body: "One input\nOne result" },
          right: { title: "Reading", body: "Every path\nEvery input" },
        },
      },
      {
        title: "Follow the values, not the names",
        text: [
          "Mistakes hide behind good names. If a function is called `add_up`, you expect it to add up, and your eyes skip over the detail.",
          "Trace it like a machine. Write down the value of each variable after each line. Here the names look perfect, but the starting value is wrong.",
        ],
        visual: {
          kind: "code",
          code: "nums = [2, 4, 6]\ntotal = 1\nfor n in nums:\n    total = total + n\nprint(total)",
          notes: ["", "Suspicious: a sum should start at 0.", "", "1, then 3, 7, 13.", "Should have been 12."],
          output: "13",
        },
      },
      {
        title: "What to look at first",
        text: [
          "Some places go wrong more than others. Check the **starting values**, the **ends of loops**, the **comparisons**, and what happens when the data is **empty**.",
          "You have made every one of these mistakes yourself by now. That experience is what makes you a good reader.",
        ],
        visual: { kind: "flow", steps: ["Starting values", "Loop ends", "< or <=", "Empty data"] },
        check: {
          q: "To multiply a list of numbers together, what should the total start at?",
          options: [
            ["1", "Yes. Multiplying by 1 changes nothing, as adding 0 does in a sum."],
            ["0", "0 times anything is 0, so the answer would always be 0."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "If it runs without errors, there's no need to read it.",
      right: "Wrong answers don't raise errors. You find them by reading and testing.",
    },
    realLife:
      "You read a contract before you sign it. Finding out what it says afterwards is the expensive way.",
    recap: [
      "Reading covers every input. Running covers one.",
      "Trace the values and don't trust the names.",
      "Look at starts, ends, comparisons and empties.",
    ],
  },

  "w11-l04": {
    question: "How do you test code you didn't write?",
    whyNow:
      "In World 10 you tested your own work, and you half knew where the weak spots were. With AI code you don't. So you need a system that doesn't rely on having written it.",
    scenes: [
      {
        title: "Three kinds of test",
        text: [
          "**Normal**: what you expect most days. **Edge**: the smallest, the largest, the empty, the exact limit. **Strange**: allowed, but unusual, such as all negative numbers or every item the same.",
          "Try at least one of each. AI code usually passes the first kind, because that is what most examples show.",
        ],
        visual: {
          kind: "boxes",
          boxes: [
            { name: "normal", value: "[3, 9, 4]" },
            { name: "edge", value: "[]" },
            { name: "strange", value: "[-5, -2, -9]" },
          ],
        },
      },
      {
        title: "A bug that hides from normal tests",
        text: [
          "This function finds the largest number by starting at 0 and looking for something bigger. With `[3, 9, 4]` it is perfect.",
          "With all negative numbers, nothing beats 0. So it answers 0, a number that isn't even in the list.",
        ],
        visual: {
          kind: "code",
          code: "def find_max(nums):\n    best = 0\n    for n in nums:\n        if n > best:\n            best = n\n    return best\n\nprint(find_max([3, 9, 4]))\nprint(find_max([-5, -2, -9]))",
          notes: ["", "The hidden mistake.", "", "", "", "", "", "Looks perfect.", "0 isn't in the list!"],
          output: "9\n0",
        },
      },
      {
        title: "Start from the data itself",
        text: [
          "Use `best = nums[0]` instead. The first item is always a fair starting point, whatever the numbers are.",
          "But now an empty list has no first item, so it needs a guard. Fixing one thing often uncovers the next. That's normal, and it's why you test again.",
        ],
        visual: {
          kind: "code",
          code: "def find_max(nums):\n    if len(nums) == 0:\n        return None\n    best = nums[0]\n    for n in nums:\n        if n > best:\n            best = n\n    return best\n\nprint(find_max([-5, -2, -9]))\nprint(find_max([]))",
          notes: ["", "Guard for the empty list.", "None means there is no answer.", "A real item from the list.", "", "", "", "", "", "Correct now.", ""],
          output: "-2\nNone",
        },
        check: {
          q: "The AI's function passes 20 tests, all with normal numbers. How sure can you be?",
          options: [
            ["Not very, because edge and strange inputs were never tried", "Yes. Twenty tests of one kind are close to one test."],
            ["Completely, 20 is a lot", "The number of tests matters less than how different they are."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "More tests are always better.",
      right: "More kinds of test are better. Ten similar ones find the same bugs as one.",
    },
    realLife:
      "Before a bridge opens, engineers load it with far more weight than normal traffic. A quiet day proves nothing.",
    recap: [
      "Test normal, edge and strange inputs.",
      "Start a search from a real item, not from 0.",
      "Test again after every fix.",
    ],
  },

  "w11-l05": {
    question: "Why not ask for the whole app at once?",
    whyNow:
      "You already split big problems into functions in World 9. An AI makes it tempting to skip that and ask for everything. This lesson is about why the old habit matters even more when someone else is typing.",
    scenes: [
      {
        title: "Big answers are hard to check",
        text: [
          "Ask for a full app and you get two hundred lines at once. Something in there is wrong. Where do you begin?",
          "Ask for one function and you get six lines. You can read them, test them and move on. It feels slower, but it finishes sooner.",
        ],
        visual: {
          kind: "compare",
          left: { title: "One huge request", body: "200 lines\nAll untested\nThe bug is anywhere" },
          right: { title: "One piece at a time", body: "6 lines\nRead and tested\nThe bug is right here" },
        },
      },
      {
        title: "Ask, check, then build on it",
        text: [
          "Work in a loop: ask for one piece, read it, test it, keep it. Build the next piece only on top of something you trust.",
          "You make the plan. The AI fills in a small box that you have drawn.",
        ],
        visual: { kind: "flow", steps: ["Ask for one piece", "Read it", "Test it", "Keep it"], loopBack: "Next piece" },
      },
      {
        title: "Three tools for messy text",
        text: [
          "`.strip()` cuts the spaces off both ends. `.lower()` makes everything small letters. `.split()` cuts a sentence into a list of words.",
          "Each one gives you a new value and leaves the original alone. You can write them one after another.",
        ],
        visual: {
          kind: "code",
          code: "text = \"  Hi There Friend \"\nprint(text.strip())\nprint(text.strip().lower())\nwords = text.split()\nprint(words)\nprint(len(words))",
          notes: ["Extra spaces and capitals.", "Spaces cut off.", "First strip, then lower.", "", "A list, so everything from List Lake works.", ""],
          output: "Hi There Friend\nhi there friend\n['Hi', 'There', 'Friend']\n3",
        },
      },
      {
        title: "A small piece that earns its place",
        text: [
          "People type extra spaces and random capitals. `clean_word` deals with that alone.",
          "Once it is tested, any other function can use it. `c[::-1]` is the text backwards, so the second function asks whether a word reads the same both ways.",
        ],
        visual: {
          kind: "code",
          code: 'def clean_word(w):\n    return w.strip().lower()\n\ndef is_palindrome(w):\n    c = clean_word(w)\n    return c == c[::-1]\n\nprint(clean_word("  Madam "))\nprint(is_palindrome("  Madam "))',
          notes: ["", "Trim the spaces, then make it small letters.", "", "", "Use the trusted piece.", "Same forwards and backwards?", "", "Test the small piece first.", "Then the one built on it."],
          output: "madam\nTrue",
        },
        check: {
          q: "is_palindrome gives a wrong answer, but clean_word has passed its tests. Where is the bug?",
          options: [
            ["In the lines that belong to is_palindrome", "Yes. Testing the small piece first narrowed it down."],
            ["It could be anywhere", "You have already checked clean_word, so half the code is ruled out."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "Getting more code at once means faster progress.",
      right: "Code only counts once you have checked it, and small pieces get checked quickly.",
    },
    realLife:
      "When you put up shelves, you check that each one is level before adding the next. You don't wait until all ten are up.",
    recap: [
      "Ask for one function at a time.",
      "Read, test and keep before moving on.",
      "You own the plan. The AI fills in pieces.",
    ],
  },

  "w11-l06": {
    question: "When should you fix it yourself, and when should you ask again?",
    whyNow:
      "You can now request, read and test. The last skill is judgement: what to do when the code is wrong. There isn't one right answer, which is why this comes after you have practised all the others.",
    scenes: [
      {
        title: "Small slip, small fix",
        text: [
          "If you can see the mistake and name it, fix it. Changing `>` to `>=` takes a few seconds, and you know that nothing else moved.",
          "Ask the AI again and it may rewrite the whole thing, putting new mistakes in parts that used to work.",
        ],
        visual: {
          kind: "code",
          code: 'def grade(score):\n    if score > 50:\n        return "Pass"\n    return "Fail"\n\nprint(grade(50))',
          notes: ["", "The rule was 50 or more. One character is missing.", "", "", "", "Should be Pass."],
          output: "Fail",
        },
      },
      {
        title: "Wrong idea, new request",
        text: [
          "If the whole approach is wrong, patching won't save it. Maybe it reads one number when you needed a list. Ask again.",
          "But first ask yourself **why** it went wrong. Usually your request left a gap. Sending the same words again gets you the same problem.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Fix it yourself", body: "You can point to the line\nYou can say what is wrong\nThe rest is good" },
          right: { title: "Ask again", body: "The approach is wrong\nIt solves another problem\nYou can't follow it at all" },
        },
      },
      {
        title: "Say what happened",
        text: [
          "\"It doesn't work\" gives an AI nothing to go on, and a human friend wouldn't do much better. Give the input, what you got, and what you expected.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Not much help", body: "It's broken, fix it" },
          right: { title: "Useful", body: "grade(50) returns Fail.\nIt should return Pass,\nbecause 50 counts as a pass." },
        },
        check: {
          q: "You have asked three times and each version fails in a new way. What now?",
          options: [
            ["Stop and split the problem into smaller pieces yourself", "Yes. The request is too big or too vague, and a fourth try won't cure that."],
            ["Ask a fourth time with more exclamation marks", "It needs more information, not more force."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "Editing AI code by hand is cheating, or beneath you.",
      right: "Making a one-character fix yourself is the quickest and safest choice.",
    },
    realLife:
      "A loose button gets sewn back on. If the coat is the wrong size, you exchange it. You know the difference without thinking.",
    recap: [
      "Can you name the bug? Fix it yourself.",
      "Wrong approach? Improve the request and ask again.",
      "Report input, result and expected result.",
    ],
  },

  "w11-boss": {
    question: "Can you take responsibility for code you didn't write alone?",
    whyNow:
      "Everything in this world meets here: a clear rule, careful reading, testing at the edges and small repairs. The final step is explaining it. When you can do that, the code is yours, no matter who typed it first.",
    scenes: [
      {
        title: "Audit in order",
        text: [
          "Someone hands you a study timer. Don't run it yet. First say what it **should** do, then read it, then test it, then repair it.",
          "Deciding what is right comes first. Otherwise you will be tempted to accept whatever it does.",
        ],
        visual: { kind: "flow", steps: ["Write down the rules", "Read every line", "Test the edges", "Repair", "Explain it"] },
      },
      {
        title: "The order of the checks matters",
        text: [
          "A goal of 0 makes no sense, so that check goes first. If it came second, `mins >= goal` would be `True` for a goal of 0, and the app would say well done for nothing.",
          "`str( )` turns a number into text so that `+` can join it. It is the reverse of `int( )`.",
        ],
        visual: {
          kind: "code",
          code: 'def study_status(mins, goal):\n    if goal <= 0:\n        return "Set a positive goal"\n    if mins >= goal:\n        return "Goal reached!"\n    return str(goal - mins) + " mins left"\n\nprint(study_status(30, 45))\nprint(study_status(45, 45))\nprint(study_status(10, 0))',
          notes: ["", "Bad input is dealt with first.", "", "Exactly on the goal counts.", "", "Number to text, then join.", "", "Normal.", "Edge.", "Strange."],
          output: "15 mins left\nGoal reached!\nSet a positive goal",
        },
        check: {
          q: "If the goal check were removed, what would study_status(10, 0) say?",
          options: [
            ["Goal reached!", "Yes. 10 >= 0 is True. No crash, just nonsense."],
            ["It would crash", "Nothing here divides by the goal, so it would run and mislead you."],
          ],
          answer: 0,
        },
      },
      {
        title: "Explaining is the final test",
        text: [
          "Go through the code aloud, line by line, to a person, a pet or an empty chair. When you hear yourself say \"and then it sort of...\", you have found the part you don't understand.",
          "Programmers call this **rubber duck debugging**, because some of them really do keep a rubber duck to talk to.",
        ],
      },
    ],
    myth: {
      wrong: "If the AI wrote it, mistakes are the AI's fault.",
      right: "You chose to use it. Whoever ships the code is responsible for it.",
    },
    realLife:
      "A newspaper editor didn't write every article, but their name is at the top. They read everything before it is printed.",
    recap: [
      "Decide what's right before you look at the result.",
      "Check bad input first.",
      "If you can't explain it, you haven't finished.",
    ],
  },

  "w12-l01": {
    question: "How do you store facts that belong together?",
    whyNow:
      "A list is fine for fifty prices. But real records have several facts each: a city, its temperature, its rainfall. Everything in the last two worlds, about data and about machines that learn from it, needs tables. So we start with one row.",
    scenes: [
      {
        title: "Names instead of positions",
        text: [
          "You could write `[\"Lahore\", 34]`. But what does `row[1]` mean? You have to remember, and one day you will remember wrongly.",
          "A **dictionary** labels every value. Each label is a **key**, and curly brackets hold it all together.",
        ],
        visual: {
          kind: "compare",
          left: { title: "List: by position", body: 'row = ["Lahore", 34]\nrow[1]' },
          right: { title: "Dictionary: by name", body: 'row = {"city": "Lahore",\n       "temp": 34}\nrow["temp"]' },
        },
      },
      {
        title: "Look up by key",
        text: [
          "`row[\"temp\"]` asks for the value stored under the label temp. The key must match exactly, including capital letters.",
          "A key that isn't there gives a `KeyError`. It is the dictionary version of going past the end of a list.",
        ],
        visual: {
          kind: "code",
          code: 'row = {"city": "Lahore", "temp": 34}\nprint(row["city"])\nprint(row["Temp"])',
          notes: ["Two keys: city and temp.", "", "Capital T. No such key."],
          output: "Lahore",
          error: "KeyError",
        },
      },
      {
        title: "A table is a list of rows",
        text: [
          "Put several dictionaries in a list and you have a table. Each dictionary is a row. The keys are the column headings.",
          "Now your loop from World 8 can walk down the table, one row at a time.",
        ],
        visual: {
          kind: "code",
          code: 'rows = [\n    {"city": "Quetta", "temp": 22},\n    {"city": "Multan", "temp": 41},\n]\nfor row in rows:\n    print(row["city"], row["temp"])',
          notes: ["A list...", "...holding one dictionary...", "...and another.", "", "row is one whole dictionary.", "Pick columns by name."],
          output: "Quetta 22\nMultan 41",
        },
        check: {
          q: "In that loop, what is row on the second pass?",
          options: [
            ["The whole Multan dictionary", "Yes. You then pick out a value by its key."],
            ["The text Multan", "That is row[\"city\"]. row itself holds the full record."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "Dictionaries replace lists.",
      right: "They work together. A list keeps many things in order. A dictionary describes one thing.",
    },
    realLife:
      "Each contact in your phone has a name, a number and maybe a photo. That is a dictionary, and the contacts app is a list of them.",
    recap: [
      "A dictionary stores values under named keys.",
      "row[\"temp\"] looks one up.",
      "A list of dictionaries is a table.",
    ],
  },

  "w12-l02": {
    question: "Can one number describe a whole class?",
    whyNow:
      "Now you can hold a table, but nobody can look at 500 rows and understand them. We need to shrink many numbers into a few. The average does this, and it uses the total and the count you learned in World 7.",
    scenes: [
      {
        title: "Share it out equally",
        text: [
          "The **average**, or **mean**, answers this: if everyone had the same amount, how much would each person have? Put it all together, then share it equally.",
          "`sum( )` adds up a list for you. It is your accumulator loop, already written.",
        ],
        visual: {
          kind: "code",
          code: "scores = [80, 90, 100]\nprint(sum(scores))\nprint(len(scores))\nprint(sum(scores) / len(scores))",
          notes: ["", "All of it together.", "Shared between how many?", "/ always gives a decimal number."],
          output: "270\n3\n90.0",
        },
      },
      {
        title: "Biggest and smallest",
        text: [
          "`max( )` finds the largest value in a list, and `min( )` the smallest. You wrote these loops yourself in the last world. Python has them ready-made.",
          "Look at them together with the average. They show how far the values are spread out.",
        ],
        visual: {
          kind: "code",
          code: "scores = [80, 95, 62]\nprint(max(scores))\nprint(min(scores))\nprint(max(scores) - min(scores))",
          notes: ["", "Largest.", "Smallest.", "How far apart they are."],
          output: "95\n62\n33",
        },
      },
      {
        title: "One huge value can drag it",
        text: [
          "Three children have Rs 10 each. Someone with Rs 1000 walks in. The average is now over Rs 250, and nobody in the room has anything like that.",
          "A value far from all the others is an **outlier**. The average is still calculated correctly, but it no longer describes a typical person.",
        ],
        visual: { kind: "bars", caption: "Rupees each. The average is 257", rows: [["Ali", 10], ["Sana", 10], ["Bilal", 10], ["Visitor", 1000]] },
        check: {
          q: "The average age in a room is 12. Must someone in the room be 12?",
          options: [
            ["No", "Right. It could be a 4-year-old and a 20-year-old."],
            ["Yes", "The average describes the group. It doesn't have to match anyone in it."],
          ],
          answer: 0,
        },
      },
      {
        title: "Never divide by an empty list",
        text: [
          "No scores means `len(scores)` is 0, and dividing by zero crashes. Use the guard from World 10: check for empty first.",
          "`//` divides and drops the part after the decimal point. It's tidy for whole numbers, but it does throw something away.",
        ],
        visual: {
          kind: "code",
          code: "print(7 / 2)\nprint(7 // 2)",
          notes: ["Exact.", "Whole part only."],
          output: "3.5\n3",
        },
      },
    ],
    myth: {
      wrong: "The average is what most people have.",
      right: "It is an equal share. With an outlier, it may describe nobody.",
    },
    realLife:
      "A cricketer's batting average hides whether they score 40 every time, or 0 and then 80.",
    recap: [
      "Average = sum divided by count.",
      "An outlier can pull it far from normal.",
      "Guard against the empty list.",
    ],
  },

  "w12-l03": {
    question: "Why can you see in a second what a table takes a minute to say?",
    whyNow:
      "An average gives you one number and loses the shape of the data. A chart keeps the shape. You multiplied text for your Eid card in Print Palace, and the very same trick now draws your first chart.",
    scenes: [
      {
        title: "Your eyes are fast at comparing lengths",
        text: [
          "To find the biggest number in a list, you have to read them all. To find the longest bar, you just look.",
          "A chart turns a **reading** job into a **seeing** job. That's the whole point of one.",
        ],
        visual: { kind: "bars", caption: "Favourite fruit, by votes", rows: [["Mango", 14], ["Apple", 6], ["Guava", 11], ["Dates", 3]] },
      },
      {
        title: "Turn a number into a length",
        text: [
          "`\"#\" * 4` makes a bar four characters long. Do that for every row and you have a bar chart, with no special tools.",
          "Each row here is a pair like `(\"Mango\", 4)`. The loop unpacks it into two variables at once.",
        ],
        visual: {
          kind: "code",
          code: 'votes = [("Mango", 4), ("Apple", 2)]\nfor fruit, count in votes:\n    print(fruit, "#" * count)',
          notes: ["A list of pairs.", "First part into fruit, second into count.", "The bigger the number, the longer the bar."],
          output: "Mango ####\nApple ##",
        },
      },
      {
        title: "The same scale for every bar",
        text: [
          "A chart is honest only if every bar uses the same rule. Here one `#` always means one vote.",
          "If one vote got `##` in some rows and `#` in others, the picture would lie, even though every number behind it was true. Remember this for the next lesson.",
        ],
        check: {
          q: "Which question is a bar chart best for?",
          options: [
            ["Which club is most popular?", "Yes. That's comparing sizes, exactly what bars are for."],
            ["What is Sana's phone number?", "That is a single fact. Look it up in the table."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "Charts are there to make a report look nicer.",
      right: "They let people compare amounts without reading every number.",
    },
    realLife:
      "The battery icon on your phone is a one-bar chart. You rarely need the exact percentage.",
    recap: [
      "Charts turn numbers into lengths you can compare.",
      "\"#\" * count draws a bar.",
      "Every bar must use the same scale.",
    ],
  },

  "w12-l04": {
    question: "How can true numbers tell a lie?",
    whyNow:
      "You can now calculate averages and draw charts, so you know how they are made. This means you can also see how they are bent. It matters before World 13, because a machine that learns from bad data believes every bit of it.",
    scenes: [
      {
        title: "Who was asked?",
        text: [
          "\"100% of students love broccoli!\" Two students were asked, and both said yes. The sum is correct. The claim is silly.",
          "The people or things you measure are the **sample**. If it is very small, one person changes everything. Also ask **who** they were: a survey at a football match will find that everyone likes football.",
        ],
        visual: {
          kind: "code",
          code: 'yes = 2\nasked = 2\nprint(yes * 100 // asked, "%")\nprint("People asked:", asked)',
          notes: ["", "", "Mathematically correct.", "The number the headline left out."],
          output: "100 %\nPeople asked: 2",
        },
      },
      {
        title: "Where does the axis start?",
        text: [
          "Two shops sold 96 and 98 cakes. Drawn from 0, the bars look nearly equal, because they are. Start the chart at 95 and one bar is three times as long as the other.",
          "No number was changed. Always look at where the scale begins.",
        ],
        visual: { kind: "bars", caption: "The same two shops, drawn honestly from 0", rows: [["Shop A", 96], ["Shop B", 98]] },
      },
      {
        title: "Three questions for any claim",
        text: [
          "**How many** were asked? **Who** were they? What has been **left out**? You can ask these about any headline, advert or chart.",
          "You aren't being rude. You're doing the job the writer should have done.",
        ],
        visual: { kind: "flow", steps: ["How many?", "Who were they?", "What's missing?"] },
        check: {
          q: "\"Our tutoring raised marks by 50%!\" What do you want to know first?",
          options: [
            ["How many students, and what their marks were before", "Yes. Going from 2 to 3 out of 100 is also a 50% rise."],
            ["What colour the advert was", "That won't help you judge the claim."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "Numbers can't lie.",
      right: "The numbers can be true while the picture they paint is false.",
    },
    realLife:
      "\"9 out of 10 people recommend it\" could mean that ten people were asked, and that they were all given a free one.",
    recap: [
      "A tiny sample proves very little.",
      "Check where the scale starts.",
      "Ask how many, who, and what's missing.",
    ],
  },

  "w12-boss": {
    question: "How do you turn a pile of answers into something worth saying?",
    whyNow:
      "You will collect data, summarise it and judge it, using lists, loops and functions from the whole course. It is also a rehearsal: World 13 follows the same path, but there the machine does the summarising.",
    scenes: [
      {
        title: "From question to conclusion",
        text: [
          "Start with a question, not with the data. \"How long do we study?\" tells you what to collect and when you are finished.",
          "The last step is the one people skip: say what the numbers mean, in plain words.",
        ],
        visual: { kind: "flow", steps: ["Ask a question", "Collect", "Clean", "Summarise", "Say what it means"] },
      },
      {
        title: "Three numbers together",
        text: [
          "Report the **count**, so people know how far to trust you. Report the **average** for the middle, and the **max** (or min) for the spread. Each covers for a weakness in the others.",
        ],
        visual: {
          kind: "code",
          code: 'mins = [20, 35, 25, 40]\nprint("Students:", len(mins))\nprint("Average:", sum(mins) // len(mins))\nprint("Max:", max(mins))',
          notes: ["", "How far can we trust this?", "What is the middle like?", "How far does it stretch?"],
          output: "Students: 4\nAverage: 30\nMax: 40",
        },
        check: {
          q: "A class reports: Students 3, Average 90 minutes, Max 240. What do you suspect?",
          options: [
            ["One outlier is pulling the average up", "Yes. The other two must total only 30 minutes between them."],
            ["Everyone studies about 90 minutes", "270 minutes in total minus 240 leaves 30 for the other two students."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "The job is finished when the numbers are printed.",
      right: "It is finished when you can say what they mean, and how sure you are.",
    },
    realLife:
      "Doctors, coaches and shopkeepers all do this: gather, summarise, then decide something.",
    recap: [
      "Begin with a question.",
      "Report count, average and spread together.",
      "End with a sentence, not a number.",
    ],
  },

  "w13-l01": {
    question: "How does a machine learn a rule nobody wrote?",
    whyNow:
      "Every rule in your programs so far was written by you. That works for discounts. But try writing the rule for \"this photo shows a cat\". Now that you understand data, you can see the other way: give the machine examples and let it find the rule.",
    scenes: [
      {
        title: "Rules in, or examples in",
        text: [
          "In normal programming, you give rules and data, and get answers. In **machine learning**, you give data **and answers**, and get a rule.",
          "The examples with their right answers are the **training data**. The answers are called **labels**.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Programming", body: "Rules + data\n\ngives answers" },
          right: { title: "Machine learning", body: "Data + answers\n\ngives rules" },
        },
      },
      {
        title: "Learning can be simple",
        text: [
          "Here are mangoes with a sweetness score and a label. Where would you draw the line between ripe and not ripe? Somewhere between 5 and 8.",
          "This program finds a line by itself: halfway between the sweetest unripe mango and the least sweet ripe one. No person typed 6.5.",
        ],
        visual: {
          kind: "code",
          code: 'not_ripe = [3, 4, 5]\nripe = [8, 9, 9]\nline = (max(not_ripe) + min(ripe)) / 2\nprint("Learned line:", line)\nprint("Is 7 ripe?", 7 >= line)',
          notes: ["Examples labelled not ripe.", "Examples labelled ripe.", "The machine works out the rule.", "", "Use it on a new mango."],
          output: "Learned line: 6.5\nIs 7 ripe? True",
        },
        check: {
          q: "You add a ripe mango with sweetness 6 to the examples. What happens to the line?",
          options: [
            ["It moves down", "Yes, to 5.5. New examples change the rule, and nobody edited the code."],
            ["Nothing, the code is the same", "The code is the same, but the rule comes from the data."],
          ],
          answer: 0,
        },
      },
      {
        title: "Bigger, but the same idea",
        text: [
          "Real systems use thousands or millions of examples and many measurements at once, so their rules are too complicated for a person to read.",
          "The idea does not change: find a rule that fits the examples, and hope it works on new ones. It doesn't understand mangoes. It found a pattern in numbers.",
        ],
      },
    ],
    myth: {
      wrong: "A machine that learns understands things the way we do.",
      right: "It finds patterns in examples. It has no idea what a mango is.",
    },
    realLife:
      "Email spam filters learn from messages people marked as junk. Nobody could write out every trick by hand.",
    recap: [
      "Machine learning turns examples into a rule.",
      "Change the examples and the rule changes.",
      "It finds patterns, without understanding them.",
    ],
  },

  "w13-l02": {
    question: "Can a machine be unfair?",
    whyNow:
      "You have just seen that the rule comes from the examples. So if the examples are lopsided, the rule will be too. This comes straight after learning from examples because it is the most important thing to know about it.",
    scenes: [
      {
        title: "It only knows what it was shown",
        text: [
          "Train a fruit sorter on ripe mangoes that are nearly all yellow. Then show it a green variety that is perfectly ripe. It says \"not ripe\".",
          "It isn't being mean. As far as it can tell, ripe means yellow. When data leaves a group out or treats it wrongly, the result is **bias**.",
        ],
        visual: { kind: "bars", caption: "Ripe mangoes in the training data", rows: [["Yellow", 95], ["Green", 5]] },
      },
      {
        title: "Count before you train",
        text: [
          "A list can count for you. `.count( )` tells you how many times a value appears. Turn it into a percentage and you see at once if one group is missing.",
          "This takes one line and can save you from an unfair machine.",
        ],
        visual: {
          kind: "code",
          code: "data = [\"yellow\", \"yellow\", \"yellow\", \"green\"]\ngreen = data.count(\"green\")\nprint(green, \"of\", len(data))\nprint(green * 100 // len(data), \"%\")",
          notes: ["", "How many times green appears.", "", "As a percentage."],
          output: "1 of 4\n25 %",
        },
      },
      {
        title: "A good score can hide it",
        text: [
          "Suppose the sorter gets every yellow mango right and every green one wrong. Its overall accuracy is 95%. That sounds excellent, unless you grow green mangoes.",
          "So measure each group **separately**.",
        ],
        visual: {
          kind: "code",
          code: 'yellow_right, yellow_total = 95, 95\ngreen_right, green_total = 0, 5\nall_right = yellow_right + green_right\nprint("Overall:", all_right, "%")\nprint("Green only:", green_right * 100 // green_total, "%")',
          notes: ["Two variables set on one line.", "Every green one is wrong.", "", "Out of 100, so this is a percentage.", "The truth for one group."],
          output: "Overall: 95 %\nGreen only: 0 %",
        },
        check: {
          q: "What is the best way to repair the sorter?",
          options: [
            ["Train it with many more ripe green mangoes", "Yes. Fix the examples and the rule follows."],
            ["Add more yellow mangoes", "That makes the imbalance worse."],
          ],
          answer: 0,
        },
      },
      {
        title: "When it's about people",
        text: [
          "A wrong mango costs a few rupees. The same mistake in a system that recognises faces, or chooses who gets a job interview, can harm real people.",
          "Machines don't invent unfairness. They copy it from us, very quickly. So someone has to ask: who is missing from this data?",
        ],
      },
    ],
    myth: {
      wrong: "Computers are neutral, so their decisions must be fair.",
      right: "They repeat whatever was in their examples, including unfairness.",
    },
    realLife:
      "Some early voice assistants struggled with certain accents, because few people with those accents were in the recordings they learned from.",
    recap: [
      "Lopsided examples give lopsided rules.",
      "Check each group, not just the overall score.",
      "Ask who is missing from the data.",
    ],
  },

  "w13-l03": {
    question: "How do you know whether a machine is any good?",
    whyNow:
      "You know a learned rule may be biased or simply wrong. Saying \"it seems to work\" isn't enough. You need to measure it, and to do that you compare two lists, using loops, indexes and counters you have had since World 8.",
    scenes: [
      {
        title: "Count how often it's right",
        text: [
          "Put the real answers beside the machine's answers and count the matches. **Accuracy** is the matches divided by the total, usually given as a percentage.",
          "We need the same position in both lists, so this is one of the times to loop over indexes.",
        ],
        visual: {
          kind: "code",
          code: 'actual = ["cat", "dog", "cat", "dog"]\npred = ["cat", "cat", "cat", "dog"]\ncorrect = 0\nfor i in range(len(actual)):\n    if actual[i] == pred[i]:\n        correct += 1\nprint(correct * 100 // len(actual), "%")',
          notes: ["The truth.", "What the machine said.", "", "i is a position in both lists.", "Do they agree here?", "", "3 out of 4."],
          output: "75 %",
        },
      },
      {
        title: "Never test on the training examples",
        text: [
          "If a teacher gives you the exact questions beforehand, a perfect mark shows only that you have a good memory.",
          "A machine can memorise too. So some examples are kept hidden during training and used only for the test. Doing well on those means it has learned something.",
        ],
        visual: { kind: "flow", steps: ["Split the examples", "Train on one part", "Test on the hidden part"] },
        check: {
          q: "A model scores 100% on its training examples and 55% on new ones. What happened?",
          options: [
            ["It memorised the examples instead of learning a general rule", "Yes. This is called overfitting."],
            ["It's an excellent model", "What matters is new examples, and there it is close to guessing."],
          ],
          answer: 0,
        },
      },
      {
        title: "Not all mistakes are equal",
        text: [
          "A spam filter that lets one advert through is a small nuisance. One that hides a letter from your school is a real problem. Both count as one mistake in the accuracy.",
          "So look at **which** mistakes it makes as well as how many.",
        ],
      },
    ],
    myth: {
      wrong: "99% accurate means nearly perfect.",
      right: "It depends on what the 1% is, and on what it was tested with.",
    },
    realLife:
      "A driving test takes place on real roads, not in a video of the lesson. It checks how you deal with something new.",
    recap: [
      "Accuracy = correct divided by total.",
      "Test on examples it has never seen.",
      "Look at which mistakes it makes, not only how many.",
    ],
  },

  "w13-l04": {
    question: "What should you never tell a machine?",
    whyNow:
      "You know now that these systems run on examples, and that examples come from people. Some of them could come from you. This is the last new lesson because it goes with you when you leave the course and use these tools every day.",
    scenes: [
      {
        title: "What you type goes somewhere",
        text: [
          "When you type into an online AI tool, your words travel to a company's computers. They may be stored. Depending on the company's rules, people may read them, or they may be used for training.",
          "You usually can't take it back. So decide **before** you press Enter.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Fine to share", body: "Explain while loops\nIdeas for a story\nWhat does this error mean?" },
          right: { title: "Keep private", body: "Full name and school\nHome address\nPhone number\nPasswords" },
        },
      },
      {
        title: "Small facts add up",
        text: [
          "Your first name is harmless. Your school is harmless. The time you walk home is harmless. Together, they tell a stranger where to find you.",
          "The same goes for other people. Your friend's secret is not yours to paste.",
        ],
        visual: { kind: "flow", steps: ["First name", "School", "Walks home at 2", "Now it's a map to you"] },
      },
      {
        title: "Let code remind you",
        text: [
          "A program can look for warning signs before a message is sent. This one counts digits, because a long run of them is often a phone number.",
          "It isn't perfect. It would also flag a long sum, and it would miss a number written in words. Filters help, but you are the real filter.",
        ],
        visual: {
          kind: "code",
          code: 'def has_phone(text):\n    digits = 0\n    for ch in text:\n        if ch.isdigit():\n            digits += 1\n    return digits >= 7\n\nprint(has_phone("Call 03001234567"))\nprint(has_phone("I am 12"))',
          notes: ["", "Your counting pattern again.", "A loop can walk through text, one character at a time.", "Is this character a digit?", "", "Seven or more looks like a phone number.", "", "", ""],
          output: "True\nFalse",
        },
        check: {
          q: "You want help with a letter to your headteacher. What should you paste into the AI?",
          options: [
            ["The letter with [name] and [school] in place of the real ones", "Yes. You get the same help and give nothing away."],
            ["The full letter, since it's only homework", "It carries your name, your school and maybe your address."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "If I delete the chat, it's gone.",
      right: "It disappears from your screen. Copies may still be kept somewhere else.",
    },
    realLife:
      "You wouldn't shout your home address across a busy bazaar. Treat an online box in the same way.",
    recap: [
      "Think before you press Enter.",
      "Swap names and places for blanks.",
      "Small facts add up to a big one.",
    ],
  },

  "w13-boss": {
    question: "What can you build now?",
    whyNow:
      "In your first lesson a robot walked three squares. Now you will plan, write, test and explain a program that takes in data and gives advice. Nothing in it is new. What's new is that you decide how it fits together.",
    scenes: [
      {
        title: "Look how far the pieces go",
        text: [
          "The Study Coach uses something from nearly every world: input and conversion, a loop filling a list, a function that returns, a guard for empty data, an average and a maximum.",
          "If one of these feels shaky, go back to that lesson first. Professionals look things up all day long.",
        ],
        visual: { kind: "flow", steps: ["Read name and scores", "Store in a list", "Summarise in a function", "Print the advice"] },
      },
      {
        title: "Keep the thinking separate from the talking",
        text: [
          "Put the calculation in a function that **returns** text. Do the reading and printing outside it. Then you can test the function without typing anything.",
          "`if not scores` is a short way to ask whether the list is empty, since an empty list counts as `False`.",
        ],
        visual: {
          kind: "code",
          code: 'def coach(name, scores):\n    if not scores:\n        return name + ": No scores yet!"\n    avg = sum(scores) // len(scores)\n    return name + " | Avg: " + str(avg)\n\nprint(coach("Pip", [80, 90, 100]))\nprint(coach("Pip", []))',
          notes: ["", "True when the list is empty.", "", "Safe, because the guard came first.", "str() so that + can join it.", "", "Normal.", "Edge."],
          output: "Pip | Avg: 90\nPip: No scores yet!",
        },
        check: {
          q: "Why test the function before you add input()?",
          options: [
            ["If something breaks later, I know the function isn't to blame", "Yes. One trusted piece at a time."],
            ["input() doesn't work with functions", "It does. The point is to test one part at a time."],
          ],
          answer: 0,
        },
      },
      {
        title: "Show someone",
        text: [
          "When it works, demonstrate it to your family. Let them choose the scores. Let them try something odd. Tell them about one bug you hit and how you found it.",
          "Then change it. Add a message, a new rule or a different subject. The best next project is one that you want to use yourself.",
        ],
      },
    ],
    myth: {
      wrong: "Now I've finished learning Python.",
      right: "You can now teach yourself the rest, which is worth more.",
    },
    realLife:
      "School reports, fitness apps and game statistics are all this program with more data and nicer colours.",
    recap: [
      "Plan it, build it in pieces, test each one.",
      "Keep calculation apart from input and output.",
      "Pick a next project that you'd use yourself.",
    ],
  },
};
