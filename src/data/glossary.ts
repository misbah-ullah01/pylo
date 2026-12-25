export interface GlossaryEntry {
  term: string;
  what: string;
  example: string;
  /** Where it is taught. */
  lessonId: string;
  /** Names tests/unit/conceptScan.ts gives to this idea. */
  features: string[];
}

/**
 * Every piece of Python in the course, in the words of the course.
 * tests/unit/glossary.test.ts makes sure nothing is used before the lesson named here.
 */
export const GLOSSARY: { group: string; entries: GlossaryEntry[] }[] = [
  {
    group: "Showing things",
    entries: [
      {
        term: "print()",
        what: "Shows something on the screen.",
        example: "print(\"Salam!\")",
        lessonId: "w04-l01",
        features: ["print()"],
      },
      {
        term: "print with commas",
        what: "Shows several things in one line, with a space between them.",
        example: "print(\"Score:\", 5)",
        lessonId: "w04-l04",
        features: ["print with commas"],
      },
      {
        term: "print() on its own",
        what: "With nothing inside, it leaves an empty line.",
        example: "print(\"Top\")\nprint()\nprint(\"Bottom\")",
        lessonId: "w04-l02",
        features: ["empty print"],
      },
      {
        term: "sep=",
        what: "Chooses what goes between the things you print.",
        example: "print(25, 12, 2026, sep=\"-\")",
        lessonId: "w04-l04",
        features: ["sep="],
      },
      {
        term: "end=",
        what: "Chooses what comes last, so the next print can stay on the same line.",
        example: "print(\"Loading\", end=\"...\")\nprint(\"done\")",
        lessonId: "w04-l04",
        features: ["end="],
      },
      {
        term: "\\n",
        what: "A new line in the middle of text.",
        example: "print(\"Up\\nDown\")",
        lessonId: "w04-l04",
        features: ["\\n"],
      },
      {
        term: "f-string",
        what: "Text with gaps. Python fills each { } with a value.",
        example: "name = \"Sana\"\nprint(f\"Hello {name}!\")",
        lessonId: "w05-l07",
        features: ["f-string"],
      },
      {
        term: "# note",
        what: "A note for people. Python skips the whole line.",
        example: "# This does nothing\nprint(\"This runs\")",
        lessonId: "w01-l01",
        features: [],
      },
    ],
  },
  {
    group: "Maths",
    entries: [
      {
        term: "+ - *",
        what: "Add, take away and multiply.",
        example: "print(2 + 3 * 4)",
        lessonId: "w04-l02",
        features: ["+", "-", "*"],
      },
      {
        term: "/",
        what: "Divides. The answer always has a decimal point.",
        example: "print(7 / 2)",
        lessonId: "w04-l05",
        features: ["/"],
      },
      {
        term: "//",
        what: "Divides and keeps only the whole part.",
        example: "print(7 // 2)",
        lessonId: "w04-l05",
        features: ["//"],
      },
      {
        term: "%",
        what: "The remainder: what is left over after sharing.",
        example: "print(7 % 2)",
        lessonId: "w04-l05",
        features: ["%"],
      },
      {
        term: "**",
        what: "Power: multiplies a number by itself.",
        example: "print(2 ** 3)",
        lessonId: "w04-l05",
        features: ["**"],
      },
      {
        term: "abs()",
        what: "The size of a number without its minus sign.",
        example: "print(abs(7 - 9))",
        lessonId: "w10-l02",
        features: ["abs()"],
      },
    ],
  },
  {
    group: "Variables and types",
    entries: [
      {
        term: "=",
        what: "Stores a value under a name.",
        example: "city = \"Quetta\"\nprint(city)",
        lessonId: "w05-l01",
        features: ["="],
      },
      {
        term: "+= and -=",
        what: "Changes a number variable by some amount.",
        example: "score = 5\nscore += 10\nprint(score)",
        lessonId: "w03-l03",
        features: ["+="],
      },
      {
        term: "Types: str, int, float, bool",
        what: "Text, whole number, decimal number, and True or False.",
        example: "print(type(\"5\"))\nprint(type(5))\nprint(type(5.0))\nprint(type(True))",
        lessonId: "w05-l02",
        features: ["type()", "float", "True / False"],
      },
      {
        term: "+ with text",
        what: "Joins two pieces of text.",
        example: "print(\"Pak\" + \"istan\")",
        lessonId: "w05-l02",
        features: ["join text"],
      },
      {
        term: "* with text",
        what: "Repeats a piece of text.",
        example: "print(\"ha\" * 3)",
        lessonId: "w04-boss",
        features: ["repeat text"],
      },
    ],
  },
  {
    group: "Asking the user",
    entries: [
      {
        term: "input()",
        what: "Waits for the user to type. The answer is always text.",
        example: "name = input(\"Your name? \")\nprint(\"Hi\", name)",
        lessonId: "w05-l03",
        features: ["input()", "input question"],
      },
      {
        term: "int()",
        what: "Turns text into a whole number.",
        example: "print(int(\"5\") + 1)",
        lessonId: "w05-l04",
        features: ["int()"],
      },
      {
        term: "float()",
        what: "Turns text into a decimal number.",
        example: "print(float(\"2.5\") + 1)",
        lessonId: "w05-l04",
        features: ["float()"],
      },
      {
        term: "str()",
        what: "Turns a number into text.",
        example: "print(\"Age: \" + str(12))",
        lessonId: "w05-l04",
        features: ["str()"],
      },
    ],
  },
  {
    group: "Making choices",
    entries: [
      {
        term: "== != < <= > >=",
        what: "Compares two values. The answer is True or False.",
        example: "print(5 == 5)\nprint(3 >= 4)",
        lessonId: "w06-l01",
        features: ["compare"],
      },
      {
        term: "if",
        what: "Runs the lines inside only when the answer is True.",
        example: "marks = 60\nif marks >= 50:\n    print(\"Passed\")",
        lessonId: "w03-l01",
        features: ["if"],
      },
      {
        term: "else",
        what: "What to do in every other case.",
        example: "rain = False\nif rain:\n    print(\"Umbrella\")\nelse:\n    print(\"Sunglasses\")",
        lessonId: "w03-l02",
        features: ["else"],
      },
      {
        term: "elif",
        what: "Another question, asked only if the ones above said no.",
        example: "t = 25\nif t >= 35:\n    print(\"Hot\")\nelif t >= 20:\n    print(\"Mild\")\nelse:\n    print(\"Cold\")",
        lessonId: "w06-l03",
        features: ["elif"],
      },
      {
        term: "and, or",
        what: "and needs both sides to be True. or needs at least one.",
        example: "print(True and False)\nprint(True or False)",
        lessonId: "w06-l04",
        features: ["and / or"],
      },
      {
        term: "not",
        what: "Turns True into False, and False into True.",
        example: "print(not True)",
        lessonId: "w06-l04",
        features: ["not"],
      },
    ],
  },
  {
    group: "Repeating",
    entries: [
      {
        term: "for ... in range()",
        what: "Repeats the lines inside a set number of times. The counter starts at 0.",
        example: "for i in range(3):\n    print(i)",
        lessonId: "w02-l01",
        features: ["for", "range()"],
      },
      {
        term: "range(start, stop, step)",
        what: "Counts from start, stops before stop, and jumps by step.",
        example: "for n in range(2, 9, 2):\n    print(n)",
        lessonId: "w02-l04",
        features: ["range start", "range step"],
      },
      {
        term: "while",
        what: "Repeats as long as the question is True.",
        example: "n = 3\nwhile n > 0:\n    print(n)\n    n -= 1",
        lessonId: "w07-l04",
        features: ["while"],
      },
      {
        term: "break",
        what: "Leaves the loop at once.",
        example: "for n in range(10):\n    if n == 2:\n        break\n    print(n)",
        lessonId: "w10-l03",
        features: ["break"],
      },
    ],
  },
  {
    group: "Drawing",
    entries: [
      {
        term: "turtle",
        what: "A robot with a pen. It walks and turns, and draws as it goes.",
        example: "import turtle\nturtle.forward(60)\nturtle.right(90)\nturtle.forward(60)",
        lessonId: "w01-l02",
        features: ["turtle", "import"],
      },
    ],
  },
  {
    group: "Lists",
    entries: [
      {
        term: "[ ]",
        what: "A list keeps many values under one name, in order.",
        example: "fruits = [\"mango\", \"apple\"]\nprint(fruits)",
        lessonId: "w08-l01",
        features: ["list"],
      },
      {
        term: "len()",
        what: "How many items there are. Works on text too.",
        example: "print(len([\"mango\", \"apple\"]))",
        lessonId: "w08-l01",
        features: ["len()"],
      },
      {
        term: "list[0]",
        what: "One item by its position. The first is 0 and the last is -1.",
        example: "days = [\"Mon\", \"Tue\", \"Wed\"]\nprint(days[0], days[-1])",
        lessonId: "w08-l02",
        features: ["index", "change an item"],
      },
      {
        term: ".append() and .remove()",
        what: "Adds an item at the end, or takes one out.",
        example: "bag = [\"pen\"]\nbag.append(\"book\")\nbag.remove(\"pen\")\nprint(bag)",
        lessonId: "w08-l03",
        features: [".append()", ".remove()"],
      },
      {
        term: "for ... in list",
        what: "Goes through a list, one item at a time.",
        example: "for f in [\"mango\", \"apple\"]:\n    print(f)",
        lessonId: "w08-l04",
        features: ["for each item"],
      },
      {
        term: "in",
        what: "Asks whether something is inside a list or a text.",
        example: "print(\"a\" in \"cat\")",
        lessonId: "w08-boss",
        features: ["in"],
      },
      {
        term: "sum() max() min()",
        what: "The total, the largest and the smallest in a list.",
        example: "n = [4, 9, 2]\nprint(sum(n), max(n), min(n))",
        lessonId: "w12-l02",
        features: ["sum()", "max()", "min()"],
      },
      {
        term: ".count()",
        what: "How many times a value appears.",
        example: "print([1, 2, 1].count(1))",
        lessonId: "w13-l02",
        features: [".count()"],
      },
      {
        term: "Pairs",
        what: "A loop can put the two parts of a pair into two variables.",
        example: "for name, votes in [(\"Ali\", 3), (\"Sana\", 5)]:\n    print(name, votes)",
        lessonId: "w12-l03",
        features: ["unpacking"],
      },
    ],
  },
  {
    group: "Working with text",
    entries: [
      {
        term: ".upper() and .lower()",
        what: "A copy in capital letters, or in small letters.",
        example: "print(\"Pylo\".upper())\nprint(\"Pylo\".lower())",
        lessonId: "w11-l05",
        features: [".lower()"],
      },
      {
        term: ".strip()",
        what: "A copy without the spaces at both ends.",
        example: "print(\"  hi  \".strip())",
        lessonId: "w11-l05",
        features: [".strip()"],
      },
      {
        term: ".split()",
        what: "Cuts a sentence into a list of words.",
        example: "print(\"one two three\".split())",
        lessonId: "w11-l05",
        features: [".split()"],
      },
      {
        term: "[::-1]",
        what: "Text or a list backwards.",
        example: "print(\"abc\"[::-1])",
        lessonId: "w11-l05",
        features: ["slice"],
      },
      {
        term: ".isdigit()",
        what: "Asks whether a text is made of digits.",
        example: "print(\"7\".isdigit())",
        lessonId: "w13-l04",
        features: [".isdigit()"],
      },
    ],
  },
  {
    group: "Functions",
    entries: [
      {
        term: "def",
        what: "Gives a job a name. Use the name with ( ) to do the job.",
        example: "def cheer():\n    print(\"Hooray!\")\n\ncheer()",
        lessonId: "w09-l01",
        features: ["def"],
      },
      {
        term: "Parameter",
        what: "A gap in the function that you fill in each time.",
        example: "def greet(name):\n    print(\"Salam\", name)\n\ngreet(\"Ali\")",
        lessonId: "w09-l02",
        features: ["parameter"],
      },
      {
        term: "return",
        what: "Sends an answer back, so the program can go on using it.",
        example: "def double(n):\n    return n * 2\n\nprint(double(5) + 1)",
        lessonId: "w09-l03",
        features: ["return"],
      },
      {
        term: "None",
        what: "What you get when a function sends nothing back.",
        example: "answer = print(\"Hi\")\nprint(answer)",
        lessonId: "w08-l03",
        features: ["None"],
      },
    ],
  },
  {
    group: "Chance",
    entries: [
      {
        term: "random.randint()",
        what: "A random whole number. Both ends can come up.",
        example: "import random\nroll = random.randint(1, 6)\nprint(1 <= roll <= 6)",
        lessonId: "w10-l01",
        features: ["random.randint()"],
      },
      {
        term: "random.choice()",
        what: "One random item from a list.",
        example: "import random\nprint(random.choice([\"cat\", \"dog\"]) in [\"cat\", \"dog\"])",
        lessonId: "w10-l01",
        features: ["random.choice()"],
      },
      {
        term: "random.seed()",
        what: "Makes the random numbers come out the same every time, for testing.",
        example: "import random\nrandom.seed(1)\nprint(random.randint(1, 1))",
        lessonId: "w10-l01",
        features: ["random.seed()"],
      },
    ],
  },
  {
    group: "Tables of data",
    entries: [
      {
        term: "{ }",
        what: "A dictionary keeps values under labels, called keys.",
        example: "row = {\"city\": \"Lahore\", \"temp\": 34}\nprint(row[\"temp\"])",
        lessonId: "w12-l01",
        features: ["dictionary"],
      },
    ],
  },
];
