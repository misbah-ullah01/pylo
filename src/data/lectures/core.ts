import type { Lecture } from "../lectureTypes";

/** Comparing values, and all of Decision Desert. */
export const CORE_LECTURES: Record<string, Lecture> = {
  "w06-l01": {
    question: "How do you ask Python a question?",
    whyNow:
      "You know that True and False are a type of their own. This is where they come from. When you compare two values, the answer is True or False. In the next lesson the program will use that answer to decide what to do, so first you need to be able to ask.",
    scenes: [
      {
        title: "A comparison is a question with an answer",
        text: [
          "`3 + 4` gives you 7. In the same way, `3 < 4` gives you `True`. It is a small calculation whose answer is a Boolean.",
          "That means you can print it, or store it in a variable, just like a number.",
        ],
        visual: {
          kind: "code",
          code: "age = 12\nprint(age > 15)\nis_child = age < 13\nprint(is_child)",
          notes: ["", "Is 12 more than 15?", "Work out the answer and store it.", ""],
          output: "False\nTrue",
        },
      },
      {
        title: "One = tells, two == asks",
        text: [
          "`age = 12` is an order: put 12 in the box. `age == 12` is a question: is it 12?",
          "The `=` sign was already taken for storing, so Python needed something else for asking. `!=` asks the opposite: is it **not** equal?",
        ],
        visual: {
          kind: "compare",
          left: { title: "= tells", body: "age = 12\n\nage is now 12" },
          right: { title: "== asks", body: "age == 12\n\nTrue or False" },
        },
        check: {
          q: "lives holds 3. What is lives != 0?",
          options: [
            ["True", "Yes. Is 3 not equal to 0? It is not, so the answer is True."],
            ["False", "Read it as a sentence: 3 is not equal to 0. That is true."],
          ],
          answer: 0,
        },
      },
      {
        title: "Types matter here too",
        text: [
          "`\"10\" == 10` is `False`. One is text and the other is a number, so they are not the same thing. Python gives no error, which makes this hard to spot.",
          "If a comparison is `False` when you are sure it should be `True`, look for a missing `int()`.",
        ],
        visual: {
          kind: "code",
          code: 'print("10" == 10)\nprint(int("10") == 10)',
          notes: ["Text against a number.", "Number against a number."],
          output: "False\nTrue",
        },
      },
    ],
    myth: {
      wrong: "== and = mean the same thing.",
      right: "= stores a value. == asks whether two values are the same.",
    },
    realLife:
      "When you type a password, the site asks one question: does this match the one we expect? The answer is True or False, nothing in between.",
    recap: [
      "A comparison gives True or False.",
      "= stores. == asks.",
      "Text never equals a number.",
    ],
  },

  "w06-l02": {
    question: "How do you make a program answer different people differently?",
    whyNow:
      "In the castle you wrote the values yourself, so you always knew what would happen. Now input brings them in, a comparison asks a question, and if chooses. This lesson snaps the three together. It is the pattern behind almost every program that feels clever.",
    scenes: [
      {
        title: "Ask, compare, choose",
        text: [
          "In the castle, you wrote `raining = False` yourself. The program already knew the answer. Now the value comes from the user, so you can't know which side will run.",
          "You are writing for both. Read the code and imagine two different people using it.",
        ],
        visual: {
          kind: "code",
          code: 'marks = int(input())\nif marks >= 50:\n    print("Passed!")\nelse:\n    print("Keep practising!")',
          notes: ["48 arrives and becomes a number.", "Is 48 at least 50? False.", "Skipped.", "", "Runs."],
          stdin: ["48"],
          output: "Keep practising!",
        },
      },
      {
        title: "Even or odd? Ask for the remainder",
        text: [
          "You know `%` from Print Palace. It gives the **remainder**, what is left over after sharing. `7 % 2` is 1, because 2 goes into 7 three times with 1 left over.",
          "Even numbers divide by 2 with nothing left. So `n % 2 == 0` asks \"is n even?\". Change the 2 and you can ask about any number: does it divide exactly?",
        ],
        visual: {
          kind: "code",
          code: "print(7 % 2)\nprint(8 % 2)\nprint(23 % 10)",
          notes: ["7 is 2+2+2 with 1 left over.", "8 is 2+2+2+2 with nothing left.", "Handy: the last digit of a number."],
          output: "1\n0\n3",
        },
        check: {
          q: "What is 10 % 3?",
          options: [
            ["1", "Yes. 3 goes in three times to make 9, and 1 is left."],
            ["3", "3 is how many times it fits. % gives what is left over."],
            ["0", "That would mean 3 divides 10 exactly."],
          ],
          answer: 0,
        },
      },
      {
        title: "Test both sides",
        text: [
          "One test can only travel down one side of the fork. The other side might be full of mistakes and you would never know.",
          "For every `if` and `else`, run it at least three times: once for each side, and once with the value on the edge.",
        ],
      },
    ],
    myth: {
      wrong: "It worked when I tried it, so the if is right.",
      right: "You tried one side. Test the other side and the edge as well.",
    },
    realLife:
      "A thermostat reads the temperature, compares it with your setting, and turns the heater on or off. That is this lesson in a box on the wall.",
    recap: [
      "Bring in a value, compare it, choose a side.",
      "% gives the remainder after dividing.",
      "Test both sides and the edge.",
    ],
  },

  "w06-l03": {
    question: "What if there are more than two answers?",
    whyNow:
      "if and else can only split things in two. Grades, medals and weather come in more than two kinds. elif adds more paths, and it brings one new thing to think about: the order of your questions.",
    scenes: [
      {
        title: "A chain of questions",
        text: [
          "`elif` is short for \"else if\". It means: the question above said no, so try this one.",
          "Python goes down the chain and takes the **first** one that is `True`. Then it jumps past all the rest.",
        ],
        visual: { kind: "flow", steps: ["score >= 80? A", "No: score >= 60? B", "No: C"] },
      },
      {
        title: "It stops at the first yes",
        text: [
          "A score of 85 is also above 60. But by then the chain is finished, so B never prints.",
          "This saves you work. When Python reaches `score >= 60`, you already know that the score is **below** 80. You don't have to write it.",
        ],
        visual: {
          kind: "code",
          code: 'score = 85\nif score >= 80:\n    print("A")\nelif score >= 60:\n    print("B")\nelse:\n    print("C")',
          notes: ["", "True, so take this path.", "Runs. The chain is finished.", "Not even checked.", "", "", ""],
          output: "A",
        },
      },
      {
        title: "Put the strictest question first",
        text: [
          "Here the easy question comes first. A score of 95 passes it, so the chain stops and nobody ever gets Gold.",
          "There is no error message, because Python did what you said. When you have several cut-off points, start with the hardest one to reach.",
        ],
        visual: {
          kind: "code",
          code: 'score = 95\nif score >= 50:\n    print("Bronze")\nelif score >= 90:\n    print("Gold")',
          notes: ["", "95 passes this, so the chain stops here.", "Wrong medal!", "Can never be reached by a high score.", ""],
          output: "Bronze",
        },
        check: {
          q: "What if you used two separate ifs instead of if and elif, with score = 95?",
          options: [
            ["Both Bronze and Gold print", "Yes. Separate ifs are separate questions, and both say True."],
            ["Only Bronze prints", "Only a chain stops early. Two separate ifs are both checked."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "elif is the same as writing another if.",
      right: "Separate ifs are all checked. In a chain, the first True ends it.",
    },
    realLife:
      "A post office asks: over 20 kg? Over 10? Over 5? The first yes sets the price, and nobody pays three times.",
    recap: [
      "elif is tried only if everything above was False.",
      "The first True wins, and the rest are skipped.",
      "Put the strictest question first.",
    ],
  },

  "w06-l04": {
    question: "How do you check two rules at once?",
    whyNow:
      "Real rules rarely depend on one thing. A ride needs you to be old enough and to have a ticket. You could put one if inside another, but it gets messy quickly. and and or let you join small questions into one, and you already know how to write the small ones.",
    scenes: [
      {
        title: "and is strict, or is relaxed",
        text: [
          "`and` is `True` only when **both** sides are `True`. One no is enough to spoil it.",
          "`or` is `True` when **at least one** side is `True`. It says no only if both sides do.",
        ],
        visual: {
          kind: "code",
          code: "print(True and False)\nprint(True or False)\nprint(True or True)",
          notes: ["One no spoils it.", "One yes is enough.", "Two yeses are fine as well."],
          output: "False\nTrue\nTrue",
        },
      },
      {
        title: "Each side must be a whole question",
        text: [
          "In English we say \"if the day is Saturday or Sunday\". If you type it like that, Python reads two parts: `day == \"Saturday\"`, and just `\"Sunday\"`.",
          "A bit of text with letters in it counts as `True` on its own. So the rule says yes on every day of the week. Write the question out in full on both sides.",
        ],
        visual: {
          kind: "code",
          code: 'day = "Monday"\nif day == "Saturday" or "Sunday":\n    print("Oops")\nif day == "Saturday" or day == "Sunday":\n    print("Rest day")\nelse:\n    print("School day")',
          notes: ["", "Wrong: the right side is only a word, and counts as True.", "Prints on a Monday!", "Right: two full questions.", "", "", ""],
          output: "Oops\nSchool day",
        },
        check: {
          q: "How do you check that n is from 1 to 10?",
          options: [
            ["n >= 1 and n <= 10", "Yes. It must pass both ends."],
            ["n >= 1 or n <= 10", "500 passes n >= 1, so it would be let in. With or, every number passes."],
          ],
          answer: 0,
        },
      },
      {
        title: "Choosing between them",
        text: [
          "Say the rule out loud with the word \"both\" and then with \"either\". \"You need **both** a ticket and to be ten\" is `and`. \"**Either** weekend day is fine\" is `or`.",
          "Careful: everyday English mixes them up. \"Children and seniors ride free\" really means `or`. Nobody is both.",
        ],
      },
      {
        title: "not turns the answer round",
        text: [
          "`not` makes `True` into `False`, and `False` into `True`. Read it out loud: if not raining.",
          "It is useful with a variable that already holds True or False.",
        ],
        visual: {
          kind: "code",
          code: "raining = False\nprint(not raining)\nif not raining:\n    print(\"Play outside\")",
          notes: ["", "False becomes True.", "Reads like a sentence.", ""],
          output: "True\nPlay outside",
        },
      },
    ],
    myth: {
      wrong: "I can write day == \"Saturday\" or \"Sunday\".",
      right: "Each side of or must be a full question: day == \"Saturday\" or day == \"Sunday\".",
    },
    realLife:
      "Phones unlock with a fingerprint or a PIN. Bank transfers often need a password and a code. Relaxed for ease, strict for safety.",
    recap: [
      "and needs both. or needs at least one.",
      "Write a complete question on each side.",
      "Ranges use and: n >= 1 and n <= 10.",
    ],
  },

  "w06-boss": {
    question: "How does a game keep score?",
    whyNow:
      "A quiz needs memory (the score), input (the answers) and decisions (right or wrong). You have learned each of these on its own. Here they depend on each other, and the order you put them in decides whether the game works.",
    scenes: [
      {
        title: "Start the score before the questions",
        text: [
          "`score = score + 1` first looks inside `score`. If the box does not exist yet, Python stops with a `NameError`.",
          "So set `score = 0` at the top. It also states a fact about the game: everybody begins with nothing.",
        ],
        visual: {
          kind: "code",
          code: "score = score + 1",
          notes: ["Look in the box called score... there isn't one."],
          output: "",
          error: "NameError",
        },
      },
      {
        title: "Two questions, two separate ifs",
        text: [
          "If you used `elif` for question 2, a player who got question 1 right would never have question 2 checked. The chain would already be over.",
          "The questions are independent, so each one gets its own `if`. Use a chain only when the options **compete** with each other.",
        ],
        visual: {
          kind: "code",
          code: 'score = 0\na1 = "Islamabad"\na2 = "K2"\nif a1 == "Islamabad":\n    score = score + 1\nif a2 == "K2":\n    score = score + 1\nprint("Score:", score)',
          notes: ["Everyone starts at 0.", "", "", "Question 1, on its own.", "", "Question 2, also on its own.", "", "Once, at the end."],
          output: "Score: 2",
        },
        check: {
          q: "There is no else in this quiz. What happens on a wrong answer?",
          options: [
            ["Nothing, the score stays the same", "Right, and that is exactly what we want."],
            ["The program crashes", "An if without an else is fine. False simply skips it."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "Always use elif for the second question.",
      right: "Use elif when only one can win. Use separate ifs when each one matters by itself.",
    },
    realLife:
      "Exam-marking software is this program with more questions. It starts at 0 and adds the marks one answer at a time.",
    recap: [
      "Create a counter before you add to it.",
      "Independent checks need separate ifs.",
      "Show the result once, at the end.",
    ],
  },
};
