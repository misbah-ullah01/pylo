import type { Lecture } from "../lectureTypes";

/** Print Palace, Variable Valley, and the print/store/return lesson in Function Forge. */
export const FOUNDATION_LECTURES: Record<string, Lecture> = {
  "w04-l01": {
    question: "What is print, and what are all those marks for?",
    whyNow:
      "print comes before everything else in Python because it is how a program talks to you. Without it, a program could be right or wrong and you would never see. You have already changed a few print lines in Robot Village. Now you learn what each part does.",
    scenes: [
      {
        title: "print means: show this on the screen",
        text: [
          "From here on you also type. Most programs have two buttons above them, **Blocks** and **Python**. They show the same program in two ways. Use blocks when an idea is new, and switch to Python when you want to practise typing.",
          "`print` is the name of a job Python already knows how to do. The job is to show something on the screen. It has nothing to do with paper or a printer.",
          "A ready-made job like this is called a **function**. You will meet many more, and they all look the same: a name, then brackets.",
        ],
        visual: { kind: "code", code: 'print("Salam!")', notes: ["Show the text Salam! on the screen."], output: "Salam!" },
      },
      {
        title: "The four parts of the line",
        text: [
          "**The name**, `print`, says which job. **The brackets** `( )` hold what you hand over. **The quotes** `\" \"` mark where text starts and stops. **The text** goes inside the quotes.",
          "Every part is needed. The name must be in small letters, because `Print` and `print` are two different names to Python.",
        ],
        visual: {
          kind: "code",
          code: 'Print("Salam!")',
          notes: ["Capital P. Python has never heard of Print, so it stops."],
          output: "",
          error: "NameError",
        },
        check: {
          q: "Which line is correct?",
          options: [
            ['print("Hello")', "Yes. Small letters, brackets, and quotes around the text."],
            ['print "Hello"', "The brackets are missing."],
            ['PRINT("Hello")', "The name must be in small letters."],
          ],
          answer: 0,
        },
      },
      {
        title: "Each print gets its own line",
        text: [
          "When a print has finished, Python moves down to the next line. So three prints give three lines.",
          "They appear in the same order as in your code, from the top down.",
        ],
        visual: {
          kind: "code",
          code: 'print("One")\nprint("Two")\nprint("Three")',
          notes: ["Shown first.", "Then this.", "Then this."],
          output: "One\nTwo\nThree",
        },
      },
      {
        title: "Notes for people start with #",
        text: [
          "A line that starts with `#` is a **comment**. Python skips it. You write comments to remind yourself, or another reader, why the code is there.",
          "You will see comments in the exercises too. They tell you what to write and where.",
        ],
        visual: {
          kind: "code",
          code: '# Greet first, to be polite\nprint("Salam!")\n# print("This never appears")',
          notes: ["Skipped.", "This one runs.", "Skipped, because it starts with #."],
          output: "Salam!",
        },
      },
    ],
    myth: {
      wrong: "print sends something to a printer.",
      right: "It shows text on the screen. The name is left over from when computers really did print on paper.",
    },
    realLife: "Every message an app shows you, from Loading to Game over, was put there by a line that does the same job as print.",
    recap: [
      "print shows what is inside its brackets.",
      "Text goes in quotes. The name print is in small letters.",
      "Each print makes a new line. Lines with # are skipped.",
    ],
  },

  "w04-l02": {
    question: "How does Python know what is text and what is a sum?",
    whyNow:
      "So far you have only printed text. print can also show numbers and answers to sums. The difference between them is just two quote marks, and mixing them up is the most common mistake in a first week of Python.",
    scenes: [
      {
        title: "With quotes: copy it",
        text: [
          "Text inside quotes is called a **string**. Python copies it out letter by letter. It does not think about what it says.",
          "It doesn't matter if the text looks like a sum. Quotes mean: leave this alone.",
        ],
        visual: {
          kind: "code",
          code: 'print("2 + 3")\nprint("100")',
          notes: ["Copied exactly, plus sign and all.", "This is text that happens to be made of digits."],
          output: "2 + 3\n100",
        },
      },
      {
        title: "Without quotes: work it out",
        text: [
          "Take the quotes away and Python treats it as something to work out. It finishes the sum first and then shows the answer.",
          "Use `+` to add, `-` to take away and `*` to multiply.",
        ],
        visual: {
          kind: "code",
          code: "print(2 + 3)\nprint(10 - 4)\nprint(6 * 7)\nprint(100)",
          notes: ["Adds.", "Takes away.", "Multiplies. The letter x is not used for this.", "A number on its own is fine too."],
          output: "5\n6\n42\n100",
        },
        check: {
          q: "What does print(\"10 * 2\") show?",
          options: [
            ["10 * 2", "Yes. The quotes tell Python to leave it alone."],
            ["20", "You would get 20 without the quotes."],
          ],
          answer: 0,
        },
      },
      {
        title: "A word without quotes is a name",
        text: [
          "Python does know what to do with numbers without quotes. A **word** without quotes is different. Python thinks it is the name of something, like `print` is.",
          "If nothing has that name, you get a `NameError`. The cure is nearly always: put quotes around it.",
        ],
        visual: {
          kind: "code",
          code: "print(Hello)",
          notes: ["Nothing is called Hello, so Python stops."],
          output: "",
          error: "NameError",
        },
      },
      {
        title: "Nothing at all gives an empty line",
        text: ["`print()` with empty brackets shows an empty line. It is useful for leaving a gap between two parts of your output."],
        visual: {
          kind: "code",
          code: 'print("Shopping list")\nprint()\nprint("Milk")',
          notes: ["", "Just an empty line.", ""],
          output: "Shopping list\n\nMilk",
        },
      },
    ],
    myth: {
      wrong: "Python can tell that \"2 + 3\" is a sum.",
      right: "Quotes always win. Inside them, everything is just letters.",
    },
    realLife: "On a shop receipt, the word TOTAL is fixed text, and the number beside it was worked out. Receipts are full of both kinds.",
    recap: [
      "Quotes: copy it exactly.",
      "No quotes: work it out, then show the answer.",
      "print() alone gives an empty line.",
    ],
  },

  "w04-l03": {
    question: "How do you read an error message without panicking?",
    whyNow:
      "Now that you type, you will make typing slips. Everybody does. It is better to meet them on purpose today, in tiny programs, than by surprise in a long one. After this lesson an error message should look like help.",
    scenes: [
      {
        title: "Things that open must close",
        text: [
          "Every `(` needs a `)`. Every opening quote needs a closing one that matches. Python has to know where a thing ends.",
          "If one is missing, Python can't read the program at all. That is a **SyntaxError**. Syntax means the rules for how code is written.",
        ],
        visual: {
          kind: "code",
          code: 'print("Salam)',
          notes: ["The quote opens and never closes, so Python can't tell where the text ends."],
          output: "",
          error: "SyntaxError",
        },
      },
      {
        title: "Two kinds of quotes",
        text: [
          "You may use double quotes or single quotes. They do the same job. They only have to match: start and finish with the same kind.",
          "Having two kinds is useful, because you can put one inside the other.",
        ],
        visual: {
          kind: "code",
          code: "print(\"Salam\")\nprint('Salam')\nprint('She said \"hello\"')",
          notes: ["Double quotes.", "Single quotes. The result is the same.", "Single outside, so double can be part of the text."],
          output: 'Salam\nSalam\nShe said "hello"',
        },
      },
      {
        title: "The apostrophe trap",
        text: [
          "Look at `'Pip's hat'`. Python starts the text at the first mark and ends it at the **second**, which is the apostrophe. The rest makes no sense to it.",
          "If your text has an apostrophe, put double quotes on the outside.",
        ],
        visual: {
          kind: "code",
          code: 'print("Pip\'s hat")',
          notes: ["Double quotes outside, so the apostrophe is just a letter."],
          output: "Pip's hat",
        },
        check: {
          q: "Which line works?",
          options: [
            ['print("It\'s hot")', "Yes. Double quotes outside, apostrophe safely inside."],
            ["print('It's hot')", "The apostrophe ends the text after It, so the rest confuses Python."],
            ['print("It\'s hot\')', "It starts with a double quote but ends with a single one. They must match."],
          ],
          answer: 0,
        },
      },
      {
        title: "Read an error in two looks",
        text: [
          "First find the **line number**. Then read the **name** of the error. Those two facts solve most problems.",
          "If the line looks fine, check the one above it. A bracket that was never closed often makes the **next** line look guilty.",
        ],
        visual: { kind: "flow", steps: ["Find the line number", "Read the error name", "Check that line", "Then the line above"] },
      },
    ],
    myth: {
      wrong: "An error means I broke something.",
      right: "Nothing is broken. Python stopped, told you where, and is waiting for you to try again.",
    },
    realLife: "Leave out a bracket in a chat message and your friend still understands. Leave out a digit in a phone number and the call fails. Code is like the phone number.",
    recap: [
      "Brackets and quotes always come in pairs.",
      "Text with an apostrophe goes in double quotes.",
      "Read the line number, then the error name.",
    ],
  },

  "w04-l04": {
    question: "How many ways can you print?",
    whyNow:
      "You can print one thing on one line. Real output needs more: a word next to a number, a list with commas, two parts on the same row. print can do all of that. You need these forms before you start printing variables, because then you will mix text and values all the time.",
    scenes: [
      {
        title: "Several things, with commas",
        text: [
          "Put commas between things and `print` shows them all on one line, with **one space** between each.",
          "The things can be different kinds. Here text and a sum sit side by side. The commas themselves are not shown.",
        ],
        visual: {
          kind: "code",
          code: 'print("Eggs in 3 boxes:", 3 * 12)\nprint("Ali", "Sana", "Pip")',
          notes: ["Text, then a sum for Python to work out.", "Three texts. Notice the spaces."],
          output: "Eggs in 3 boxes: 36\nAli Sana Pip",
        },
        check: {
          q: "What does print(\"Score:\", 5 + 5) show?",
          options: [
            ["Score: 10", "Yes. The text is copied and the sum is worked out."],
            ["Score:, 10", "The comma only separates things in your code. It is never shown."],
            ["Score: 5 + 5", "5 + 5 has no quotes, so it gets worked out."],
          ],
          answer: 0,
        },
      },
      {
        title: "sep: choose what goes between",
        text: [
          "The space between items is only the usual choice. `sep` is short for **separator**, and it lets you pick something else.",
          "Whatever you write in its quotes is used exactly. If you want a space after a comma, write one. `sep=\"\"` puts nothing between them.",
        ],
        visual: {
          kind: "code",
          code: 'print("Ali", "Sana", "Pip", sep=", ")\nprint(14, 8, 2026, sep="/")\nprint("sun", "flower", sep="")',
          notes: ["A comma and a space.", "Good for dates.", "Nothing between, so they touch."],
          output: "Ali, Sana, Pip\n14/8/2026\nsunflower",
        },
      },
      {
        title: "end: choose what comes last",
        text: [
          "After a print, Python normally moves to a new line. `end` lets you change that. With `end=\" \"` it adds a space and stays on the same row.",
          "So the next print carries on right beside it.",
        ],
        visual: {
          kind: "code",
          code: 'print("Loading", end="...")\nprint("done!")',
          notes: ["Ends with three dots and does not move down.", "Appears on the same row."],
          output: "Loading...done!",
        },
      },
      {
        title: "\\n: a new line in the middle",
        text: [
          "Sometimes you want one text to cover two rows. Inside quotes, `\\n` means \"go to a new line here\". It is a backslash and the letter n, and neither one is shown.",
          "These two programs give the same result. Use whichever is easier to read.",
        ],
        visual: {
          kind: "code",
          code: 'print("Roses\\nTulips")\nprint("Roses")\nprint("Tulips")',
          notes: ["One print, two rows.", "The same thing", "with two prints."],
          output: "Roses\nTulips\nRoses\nTulips",
        },
      },
    ],
    myth: {
      wrong: "I need a different command for each kind of output.",
      right: "It is always print. Commas, sep, end and \\n only change how the result is laid out.",
    },
    realLife: "A scoreboard shows PAK 184/3. The slash sits between two numbers, just like sep=\"/\".",
    recap: [
      "Commas show several things with a space between.",
      "sep changes what goes between. end changes what comes last.",
      "\\n inside text starts a new line.",
    ],
  },

  "w04-l05": {
    question: "Which maths can Python do, and in what order?",
    whyNow:
      "You have used + and * inside print. Soon you will store answers and build on them, so first you need all seven signs and the order they run in. We try them inside print, where you can see each answer straight away.",
    scenes: [
      {
        title: "The four you know",
        text: [
          "`+` adds, `-` takes away, `*` multiplies and `/` divides.",
          "One surprise: `/` always gives a **decimal** number, even when it divides exactly. That is why the last line shows `4.0` and not `4`.",
        ],
        visual: {
          kind: "code",
          code: "print(8 + 2)\nprint(8 - 2)\nprint(8 * 2)\nprint(8 / 2)",
          notes: ["Add.", "Take away.", "Multiply.", "Divide. Always a decimal."],
          output: "10\n6\n16\n4.0",
        },
      },
      {
        title: "Three signs for sharing",
        text: [
          "Share 17 sweets between 5 friends. There are three different questions, so there are three signs.",
          "`/` asks: how much **exactly**? `//` asks: how many **whole** ones each? `%` asks: how many are **left over**? The `%` sign is not a percentage here. It is called the remainder.",
        ],
        visual: {
          kind: "code",
          code: "print(17 / 5)\nprint(17 // 5)\nprint(17 % 5)",
          notes: ["Exactly: cut the sweets up.", "Whole sweets each.", "Sweets left in the bag."],
          output: "3.4\n3\n2",
        },
        check: {
          q: "23 children go in cars that hold 4. Which one tells you how many children are left after filling whole cars?",
          options: [
            ["23 % 4", "Yes. It gives 3, the ones left over."],
            ["23 // 4", "That gives 5, the number of full cars."],
            ["23 / 4", "That gives 5.75, and nobody wants 0.75 of a car."],
          ],
          answer: 0,
        },
      },
      {
        title: "Which part goes first?",
        text: [
          "Python follows the same order as your maths class. **Brackets** first, then powers, then `*`, `/`, `//` and `%`, and last `+` and `-`. Signs on the same level go from left to right.",
          "If you are not sure, add brackets. They cost nothing, and they show the reader what you meant.",
        ],
        visual: {
          kind: "code",
          code: "print(2 + 3 * 4)\nprint((2 + 3) * 4)\nprint(20 - 5 - 3)",
          notes: ["3 * 4 first, then add 2.", "The brackets go first.", "Left to right: 15, then 12."],
          output: "14\n20\n12",
        },
      },
      {
        title: "Powers",
        text: ["`**` multiplies a number by itself again and again. `2 ** 3` means 2 * 2 * 2. `5 ** 2` is 5 squared."],
        visual: {
          kind: "code",
          code: "print(5 ** 2)\nprint(2 ** 10)",
          notes: ["5 * 5", "Ten 2s multiplied together."],
          output: "25\n1024",
        },
      },
      {
        title: "One thing you can't do",
        text: ["Nothing can be shared between zero people. Python stops with a `ZeroDivisionError`. This is true for `/`, `//` and `%`."],
        visual: {
          kind: "code",
          code: "print(10 / 0)",
          notes: ["No answer exists, so Python stops."],
          output: "",
          error: "ZeroDivisionError",
        },
      },
    ],
    myth: {
      wrong: "% works out a percentage.",
      right: "In Python it gives what is left over after sharing.",
    },
    realLife: "A clock uses % all day. 15 hours is 15 % 12, which is 3 o'clock.",
    recap: [
      "/ is exact, // counts whole ones, % is what's left.",
      "Brackets first, then * and /, then + and -.",
      "/ always gives a decimal, such as 4.0.",
    ],
  },

  "w04-boss": {
    question: "How do you make something you'd be happy to show someone?",
    whyNow:
      "You know every common way to print. A project uses them together without telling you which one to pick. There is only one new idea, multiplying text, so your attention can go on getting the result to look exactly right.",
    scenes: [
      {
        title: "Design first, type second",
        text: [
          "Draw the card on paper before you touch the keyboard. Each row on paper becomes one `print`. Then you are copying from a plan, and not inventing while you type.",
        ],
        visual: { kind: "flow", steps: ["Sketch the card", "One print per row", "Run and compare"], loopBack: "Adjust and run again" },
      },
      {
        title: "Text can be multiplied",
        text: [
          "With numbers, `*` multiplies. With text and a number, it **repeats**. `\"=\" * 12` gives twelve equals signs in a row.",
          "Typing twelve by hand is slow, and sooner or later you will miscount.",
        ],
        visual: {
          kind: "code",
          code: 'print("=" * 12)\nprint("ha" * 3)',
          notes: ["Twelve copies, joined together.", "It works with longer text too."],
          output: "============\nhahaha",
        },
        check: {
          q: "What does print(\"5\" * 3) show?",
          options: [
            ["555", "Yes. \"5\" is text because of its quotes, so it is repeated."],
            ["15", "That would be 5 * 3 without quotes."],
          ],
          answer: 0,
        },
      },
      {
        title: "Line things up by counting",
        text: [
          "Every letter, space and star takes the same width here. So a border fits when it has as many characters as the row it goes with.",
          "`* Eid Mubarak *` is 15 characters long. Count the spaces too. That is why the border is 15 wide.",
        ],
        visual: {
          kind: "code",
          code: 'print("*" * 15)\nprint("* Eid Mubarak *")\nprint("*" * 15)',
          notes: ["15 wide.", "Also 15, with the spaces.", "Same as the top."],
          output: "***************\n* Eid Mubarak *\n***************",
        },
      },
    ],
    myth: {
      wrong: "Decoration isn't real programming.",
      right: "Getting output to look exactly right takes the same care as getting a sum right.",
    },
    realLife: "Bus tickets and shop receipts are printed row by row like this, with repeated characters for the dividing lines.",
    recap: [
      "Plan the output, then write one print per row.",
      "Text times a number repeats the text.",
      "Count characters to line rows up.",
    ],
  },

  "w05-l01": {
    question: "How does a program remember something?",
    whyNow:
      "print shows a value and then it is gone. If you want to use a name three times, you have to type it three times. Variables fix that. They come right after print, because now you have a way to look inside them.",
    scenes: [
      {
        title: "A box with a label",
        text: [
          "A **variable** is a named place that holds one value. Picture a box with a label on the front.",
          "`age = 12` makes a box, writes age on the label and puts 12 inside. Read the `=` as **gets**: age gets 12.",
        ],
        visual: {
          kind: "boxes",
          boxes: [
            { name: "name", value: '"Sana"', note: "text, so it has quotes" },
            { name: "age", value: "12", note: "a number, so no quotes" },
          ],
        },
      },
      {
        title: "Storing shows nothing",
        text: [
          "Making a box is silent. Nothing appears on the screen until you `print` it.",
          "To see what is inside, print the name **without** quotes. With quotes you only get the word.",
        ],
        visual: {
          kind: "code",
          code: 'city = "Multan"\nprint(city)\nprint("city")',
          notes: ["Stored. Nothing is shown.", "No quotes: look in the box.", "Quotes: just the word city."],
          output: "Multan\ncity",
        },
        check: {
          q: "pet = \"cat\". What does print(\"My pet:\", pet) show?",
          options: [
            ["My pet: cat", "Yes. The first part has quotes and is copied. The second is looked up."],
            ["My pet: pet", "pet has no quotes there, so Python looks in the box."],
          ],
          answer: 0,
        },
      },
      {
        title: "Make it before you use it",
        text: [
          "Python reads from the top. If a line uses a box that has not been made yet, you get a `NameError`.",
          "You get the same error if you spell the name differently in two places. Check spelling first.",
        ],
        visual: {
          kind: "code",
          code: "print(score)\nscore = 10",
          notes: ["There is no score yet, so Python stops here.", "Too late. This line never runs."],
          output: "",
          error: "NameError",
        },
      },
      {
        title: "Why bother?",
        text: [
          "Write the value once and use it everywhere. When it changes, you change **one** line.",
          "Try it: change the name on line 1 and run it again. All three lines follow.",
        ],
        visual: {
          kind: "code",
          code: 'player = "Ali"\nprint("Welcome,", player)\nprint("Good luck,", player)\nprint("Goodbye,", player)',
          notes: ["The only line to change.", "", "", ""],
          output: "Welcome, Ali\nGood luck, Ali\nGoodbye, Ali",
        },
      },
    ],
    myth: {
      wrong: "= means the two sides are equal, like in maths.",
      right: "In Python = means store. The name on the left gets the value on the right.",
    },
    realLife: "Your contacts list is full of variables. You tap Ammi, not eleven digits. When her number changes, you update one entry.",
    recap: [
      "name = value makes a box and fills it.",
      "print(name) looks in the box. print(\"name\") shows the word.",
      "Make a variable before you use it.",
    ],
  },

  "w03-l03": {
    question: "How can a value change while the program runs?",
    whyNow:
      "You can fill a box once. Scores, lives and coins need to change again and again. This lesson shows how, and it clears up the one line of Python that looks impossible: coins = coins + 3.",
    scenes: [
      {
        title: "A new value pushes out the old one",
        text: [
          "Put a second value in a box and the first one is gone. A box holds **one** value at a time, and Python keeps no history.",
          "That is usually what you want. A score should always be the latest score.",
        ],
        visual: {
          kind: "code",
          code: "score = 10\nprint(score)\nscore = 4\nprint(score)",
          notes: ["", "Shows 10.", "10 is gone now.", "Shows 4."],
          output: "10\n4",
        },
      },
      {
        title: "The right side happens first",
        text: [
          "`coins = coins + 3` is impossible as maths. In Python it is an order with two steps.",
          "**Step 1**, the right side: look in the box, find 5, add 3, get 8. **Step 2**, the left side: put 8 in the box.",
        ],
        visual: {
          kind: "code",
          code: "coins = 5\ncoins = coins + 3\nprint(coins)",
          notes: ["", "Work out 5 + 3, then store 8.", ""],
          output: "8",
        },
        check: {
          q: "lives = 3, then lives = lives - 1, then lives = lives - 1 again. What is lives?",
          options: [
            ["1", "Yes. 3, then 2, then 1."],
            ["2", "That is after the first of the two lines."],
            ["-1", "Each line starts from the value that is in the box at that moment."],
          ],
          answer: 0,
        },
      },
      {
        title: "A shorter way to write it",
        text: [
          "Adding to a box is so common that it has a short form. `coins += 3` means exactly `coins = coins + 3`.",
          "The other signs have one too: `-=` takes away and `*=` multiplies. The box must already have a value in it.",
        ],
        visual: {
          kind: "code",
          code: "coins = 10\ncoins += 5\ncoins -= 2\ncoins *= 2\nprint(coins)",
          notes: ["", "15", "13", "26", ""],
          output: "26",
        },
      },
      {
        title: "Other boxes don't follow along",
        text: [
          "`total = price * 2` works out the answer **once** and stores that number. It does not remember where the number came from.",
          "If `price` changes later, `total` stays as it was until you work it out again.",
        ],
        visual: {
          kind: "code",
          code: "price = 100\ntotal = price * 2\nprice = 500\nprint(total)",
          notes: ["", "Worked out now: 200 is stored.", "Changes price only.", "Still 200."],
          output: "200",
        },
      },
    ],
    myth: {
      wrong: "score = 5 adds 5 to the score.",
      right: "It throws the old score away. To add, write score = score + 5 or score += 5.",
    },
    realLife: "When you buy credit for your phone, the new balance is the old balance plus what you paid. Old value in, new value out.",
    recap: [
      "A new value replaces the old one.",
      "Right side first, then store it.",
      "coins += 3 is short for coins = coins + 3.",
    ],
  },

  "w05-l05": {
    question: "What may you call a variable, and what is not allowed?",
    whyNow:
      "You are about to use many variables at once, so you need names that Python accepts and that you will still understand tomorrow. There are only a few rules. Learn them now and you will avoid a whole family of SyntaxErrors.",
    scenes: [
      {
        title: "The four rules",
        text: [
          "**1.** Use only letters, digits and the underscore `_`. **2.** Don't start with a digit. **3.** No spaces and no hyphens. **4.** Don't use a word Python keeps for itself.",
          "Break one and the program will not start.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Allowed", body: "mango_price\nplayer2\n_secret\ntotalScore" },
          right: { title: "Not allowed", body: "mango price\n2player\nmango-price\nclass" },
        },
        check: {
          q: "Which name is allowed?",
          options: [
            ["team_1", "Yes. Letters, an underscore, and a digit that is not first."],
            ["1st_team", "It starts with a digit."],
            ["team-1", "Python reads the hyphen as a minus sign: team take away 1."],
          ],
          answer: 0,
        },
      },
      {
        title: "Words Python keeps for itself",
        text: [
          "Some words already have a job in the language. They are called **keywords**. A few you will learn soon are `if`, `else`, `for`, `while`, `def`, `return`, `and`, `or`, `not`, `class`, `True` and `False`.",
          "There are about 35. You don't need a list. Python tells you with a SyntaxError, and then you pick a longer name such as `class_number`.",
        ],
        visual: {
          kind: "code",
          code: "class = 7\nprint(class)",
          notes: ["class is a keyword, so Python can't read this line.", ""],
          output: "",
          error: "SyntaxError",
        },
      },
      {
        title: "Capital letters count",
        text: [
          "`Score`, `score` and `SCORE` are three different boxes. If you store in one and print another, you get a NameError.",
          "Stick to small letters with underscores between words. It is what most Python programmers do, and you never have to wonder.",
        ],
        visual: {
          kind: "code",
          code: "Score = 10\nprint(score)",
          notes: ["Capital S.", "Small s. That box does not exist."],
          output: "",
          error: "NameError",
        },
      },
      {
        title: "Allowed, but a bad idea",
        text: [
          "Python lets you call a variable `print`. Then `print` is no longer the job you know, and your next print line breaks. Leave the names of ready-made functions alone.",
          "Also avoid names that say nothing. `mp` is quick to type and slow to understand. `mango_price` needs no explaining.",
        ],
        visual: {
          kind: "code",
          code: "print = 5\nprint(10)",
          notes: ["Allowed, sadly. print is now just the number 5.", "5 can't show anything, so Python stops."],
          output: "",
          error: "TypeError",
        },
      },
    ],
    myth: {
      wrong: "Python understands what my variable is about from its name.",
      right: "Python doesn't care what the name means. Good names are for people.",
    },
    realLife: "Files on a computer have naming rules too. And you know the trouble a file called new2final brings a month later.",
    recap: [
      "Letters, digits and _ only. Never start with a digit.",
      "No spaces, no keywords. Capitals matter.",
      "Pick names that say what the value is.",
    ],
  },

  "w05-l02": {
    question: "Why is \"5\" + \"5\" equal to 55?",
    whyNow:
      "You can store text and numbers in boxes. Python treats them very differently, and it also has more than one kind of number. If you know the type of a value, you can predict what Python will do with it. That makes the next five lessons much easier.",
    scenes: [
      {
        title: "Four types you will use all the time",
        text: [
          "A **type** says what kind of thing a value is. `int` is a whole number. `float` is a number with a decimal point. `str` is text. `bool` is `True` or `False`.",
          "You never have to announce the type. Python sees it from how you write the value.",
        ],
        visual: {
          kind: "boxes",
          boxes: [
            { name: "age", value: "12", note: "int: whole number" },
            { name: "height", value: "1.5", note: "float: decimal" },
            { name: "name", value: '"Sana"', note: "str: text in quotes" },
            { name: "is_student", value: "True", note: "bool: yes or no" },
          ],
        },
      },
      {
        title: "type() tells you",
        text: [
          "When you aren't sure, ask. `type( )` gives you the type of whatever is in its brackets.",
          "The two lines below look almost the same. Only one of them is a number.",
        ],
        visual: {
          kind: "code",
          code: 'print(type(12))\nprint(type("12"))\nprint(type(12.0))',
          notes: ["No quotes, no point.", "Quotes, so it is text.", "A decimal point, so it is a float."],
          output: "<class 'int'>\n<class 'str'>\n<class 'float'>",
        },
        check: {
          q: "What type is \"3.5\"?",
          options: [
            ["str", "Yes. The quotes decide. It is text."],
            ["float", "3.5 without quotes would be a float."],
          ],
          answer: 0,
        },
      },
      {
        title: "What each type can and can't do",
        text: [
          "**int**: easy. All seven maths signs work. Use it to count things. **float**: the same maths, for things you measure. Tiny errors can creep in, as you see below.",
          "**str**: you can join text with `+` and repeat it with `*`. You can't subtract or divide it. **bool**: only two values. It answers yes or no questions, and you will use it a lot in the next world.",
        ],
        visual: {
          kind: "code",
          code: 'print(7 + 2)\nprint(0.1 + 0.2)\nprint("sun" + "flower")\nprint("na" * 3)',
          notes: ["int: exact.", "float: very close, but not perfect. Every computer does this.", "str: + joins.", "str: * repeats."],
          output: "9\n0.30000000000000004\nsunflower\nnanana",
        },
      },
      {
        title: "+ has two jobs",
        text: [
          "With two numbers, `+` adds. With two texts, `+` joins, and it adds no space. Python looks at the types and picks the job.",
          "Text **and** a number? Python can't tell if you want to add or join. It does not guess. It stops with a `TypeError`. Use a comma in `print` instead.",
        ],
        visual: {
          kind: "code",
          code: 'print(5 + 5)\nprint("5" + "5")\nprint("Age:", 12)\nprint("Age: " + 12)',
          notes: ["Two numbers: add.", "Two texts: join.", "A comma: show both. Always fine.", "Text + number. Python stops."],
          output: "10\n55\nAge: 12",
          error: "TypeError",
        },
      },
    ],
    myth: {
      wrong: "Python should just know that \"5\" is a number.",
      right: "Quotes always mean text. Python can't guess which one you wanted.",
    },
    realLife: "A phone number is made of digits, but nobody adds two phone numbers together. It is text. Stored as a number, 0300 would lose its first zero.",
    recap: [
      "int counts, float measures, str is text, bool is True or False.",
      "+ adds numbers but joins text.",
      "Text + number is a TypeError. Use a comma.",
    ],
  },

  "w05-l06": {
    question: "Does a sum change the variable?",
    whyNow:
      "You know the signs, you know how to store a value, and you know the types. Now we put them together. The same sum has a different effect inside a print and after an = sign. Many people get stuck here, so we go slowly.",
    scenes: [
      {
        title: "Inside print: shown, then forgotten",
        text: [
          "`print(price + 20)` looks in the box, works out the sum and shows it. That is all. The box is **not** changed.",
          "It is like doing a sum on a calculator and not writing it down.",
        ],
        visual: {
          kind: "code",
          code: "price = 100\nprint(price + 20)\nprint(price)",
          notes: ["", "Shows 120.", "Still 100. Nothing was stored."],
          output: "120\n100",
        },
      },
      {
        title: "After =: stored, and silent",
        text: [
          "`total = price + 20` works out the same sum and puts the answer in a box. Nothing appears on the screen.",
          "To change `price` **itself**, store the answer back in `price`.",
        ],
        visual: {
          kind: "code",
          code: "price = 100\ntotal = price + 20\nprint(price, total)\nprice = price + 20\nprint(price, total)",
          notes: ["", "A new box. price is not changed.", "", "Now price itself changes.", ""],
          output: "100 120\n120 120",
        },
        check: {
          q: "x = 5, then print(x * 2), then print(x). What appears?",
          options: [
            ["10, then 5", "Yes. The first print only shows the sum. x is still 5."],
            ["10, then 10", "Nothing was stored in x, so it is still 5."],
          ],
          answer: 0,
        },
      },
      {
        title: "On its own line: lost",
        text: [
          "A sum with no print and no `=` is allowed. Python works it out and throws the answer away. There is no error, so this one is hard to spot.",
          "Ask of every sum: do I want to **show** it or **keep** it?",
        ],
        visual: {
          kind: "code",
          code: "coins = 10\ncoins + 5\nprint(coins)",
          notes: ["", "Worked out, then thrown away.", "Still 10."],
          output: "10",
        },
      },
      {
        title: "The answer has a type too",
        text: [
          "Whole number with whole number gives a whole number, except for `/`, which always gives a float. If **one** of the two is a float, the answer is a float.",
          "Text plays by its own rules: `+` joins, `*` repeats, and anything else is a TypeError.",
        ],
        visual: {
          kind: "code",
          code: 'bags = 6\nprint(bags * 2)\nprint(bags / 2)\nprint(bags // 2)\nprint(bags + 0.5)\nword = "6"\nprint(word * 2)',
          notes: ["", "int with int: 12", "/ gives a float.", "// keeps it whole.", "One float makes it a float.", "Now it is text.", "Repeated, not doubled."],
          output: "12\n3.0\n3\n6.5\n66",
        },
      },
      {
        title: "Show it or store it?",
        text: [
          "Need the answer once? Put the sum inside `print`. Need it again later? Store it in a variable with a good name.",
          "Later, when you write your own functions, there is a third choice called `return`. It hands an answer back. You will compare all three then.",
        ],
        visual: {
          kind: "compare",
          left: { title: "print(price * 3)", body: "Shows it\nprice unchanged\nAnswer is gone" },
          right: { title: "bill = price * 3", body: "Shows nothing\nprice unchanged\nAnswer kept in bill" },
        },
      },
    ],
    myth: {
      wrong: "print(score + 1) makes the score go up.",
      right: "It shows a bigger number. The score only changes when you store something in it.",
    },
    realLife: "A shopkeeper can tell you the total, or write it in the book. Only what is in the book is there tomorrow.",
    recap: [
      "In print, a sum is shown and forgotten.",
      "After =, a sum is kept and nothing is shown.",
      "/ gives a float. Text joins and repeats.",
    ],
  },

  "w05-l03": {
    question: "How can one program work for everybody?",
    whyNow:
      "So far, every value was typed into the code by you. That means one program, one result. input() lets values arrive while the program runs. It comes after types, because the value it gives you always has the same type, and that catches people out.",
    scenes: [
      {
        title: "The program stops and waits",
        text: [
          "When Python reaches `input()`, it pauses. Nothing below it runs until the user types something and presses Enter.",
          "Then `input()` hands you what they typed, and that needs somewhere to go. So store it in a variable.",
        ],
        visual: { kind: "flow", steps: ["Reach input()", "Wait for the user", "Store what they typed", "Carry on"] },
      },
      {
        title: "Ask a question",
        text: [
          "Text inside the brackets is shown while the program waits. It tells the user what to type. End it with a space, so the answer does not touch the question.",
          "Empty brackets work too, but then the user sees a blank box and has to guess.",
        ],
        visual: {
          kind: "code",
          code: 'name = input("What is your name? ")\nprint("Salam,", name)',
          notes: ["Shows the question, waits, stores the answer.", "Uses whatever is in the box."],
          stdin: ["Sana"],
          output: "What is your name? Salam, Sana",
        },
        check: {
          q: "What would print(\"Salam, name\") show?",
          options: [
            ["Salam, name", "Yes. Inside quotes, name is just four letters."],
            ["Salam, and then what the user typed", "Python never looks for variables inside plain quotes."],
          ],
          answer: 0,
        },
      },
      {
        title: "Two answers need two inputs",
        text: [
          "Each `input()` reads one answer, in order. If you forget to store one, that answer is lost.",
        ],
        visual: {
          kind: "code",
          code: 'name = input("Name? ")\nsport = input("Sport? ")\nprint(name, "loves", sport)',
          notes: ["Gets the first answer.", "Gets the second answer.", ""],
          stdin: ["Bilal", "cricket"],
          output: "Name? Sport? Bilal loves cricket",
        },
      },
      {
        title: "It is always text",
        text: [
          "Python can't know whether someone will type 7, seven or Lahore. So `input()` makes one promise it can always keep: you get a **str**.",
          "Type a number below and see. It looks like a number, but its type is `str`. The next lesson shows what to do about that.",
        ],
        visual: {
          kind: "code",
          code: 'age = input("How old are you? ")\nprint(type(age))',
          notes: ["", "str, whatever you type."],
          stdin: ["12"],
          output: "How old are you? <class 'str'>",
        },
      },
    ],
    myth: {
      wrong: "input() puts the answer straight into my program.",
      right: "It hands you the answer. You have to store it in a variable or it is gone.",
    },
    realLife: "Every search box, login screen and order form is a program waiting at an input.",
    recap: [
      "input() waits until the user presses Enter.",
      "Store what it gives you.",
      "What you get is always text.",
    ],
  },

  "w05-l04": {
    question: "Why does the calculator think 7 doubled is 77?",
    whyNow:
      "This is where the last lessons meet. You know that text and numbers behave differently, and that input() always gives text. Put them together and you hit the most famous beginner bug in Python. Now you have what you need to understand it and fix it.",
    scenes: [
      {
        title: "A wrong answer with no error",
        text: [
          "Type 7 below. You get 77, because `n` holds the **text** \"7\", and text times 2 is two copies.",
          "Python does not complain. That makes this bug easy to miss.",
        ],
        visual: {
          kind: "code",
          code: 'n = input("A number? ")\nprint(n * 2)',
          notes: ["n holds text.", "Two copies of the text."],
          stdin: ["7"],
          output: "A number? 77",
        },
      },
      {
        title: "int() makes a whole number",
        text: [
          "`int(\"7\")` reads the text and gives back the number 7. Then `*` really multiplies.",
          "Read `int(input())` from the **inside out**. First `input()` gets the text. Then `int( )` changes it. Count the brackets: two open, two close.",
        ],
        visual: {
          kind: "code",
          code: 'n = int(input("A number? "))\nprint(n * 2)',
          notes: ["Get text, make it a number, store it.", "Real multiplication."],
          stdin: ["7"],
          output: "A number? 14",
        },
        check: {
          q: "a = input() and b = input(). The user types 3, then 4. What is a + b?",
          options: [
            ["34", "Yes. Both are text, so + joins them."],
            ["7", "That needs int() around each input."],
          ],
          answer: 0,
        },
      },
      {
        title: "float() and str()",
        text: [
          "`float( )` makes a decimal number. Use it for prices, weights and heights, where someone may type 1.5.",
          "`str( )` goes the other way and makes text. You need it when you want to join a number to text with `+`.",
        ],
        visual: {
          kind: "code",
          code: 'print(float("1.5") * 2)\nprint("Age: " + str(12))\nprint(int(3.9))',
          notes: ["Text to decimal number.", "Number to text, so + can join.", "int() cuts the decimals off. It does not round."],
          output: "3.0\nAge: 12\n3",
        },
      },
      {
        title: "Some text can't be changed",
        text: [
          "`int(\"seven\")` stops with a `ValueError`. So does `int(\"1.5\")`, because 1.5 is not a whole number.",
          "Only change what you will do maths with. A name or a phone number should stay text.",
        ],
        visual: {
          kind: "code",
          code: 'print(int("42") + 1)\nprint(int("seven"))',
          notes: ["Digits: fine.", "Not digits. Python stops."],
          output: "43",
          error: "ValueError",
        },
      },
    ],
    myth: {
      wrong: "If the user types a number, Python stores a number.",
      right: "input() always gives text. You change it with int() or float().",
    },
    realLife: "Website forms have the same problem. Every price and age you type arrives as text and must be changed before anyone does the sums.",
    recap: [
      "int() for whole numbers, float() for decimals, str() for text.",
      "int(input()) reads a whole number.",
      "A ValueError means the text wasn't a number.",
    ],
  },

  "w05-l07": {
    question: "What is the easiest way to put values into a sentence?",
    whyNow:
      "You can mix text and values with commas, or with + and str(). Both get messy in a long sentence. f-strings are the tidy way, and most Python programmers use them every day. You needed variables and types first, because an f-string is full of both.",
    scenes: [
      {
        title: "Text with gaps",
        text: [
          "Put an `f` right before the opening quote. Now every pair of curly brackets `{ }` is a gap, and Python fills it with the value.",
          "The f stands for **formatted**.",
        ],
        visual: {
          kind: "code",
          code: 'name = "Sana"\nage = 12\nprint(f"{name} is {age} years old.")',
          notes: ["", "", "Two gaps, filled from the two boxes."],
          output: "Sana is 12 years old.",
        },
      },
      {
        title: "Three ways to say the same thing",
        text: [
          "All three lines below show the same sentence. Look at how much work each one is.",
          "Commas are quick, but they always add a space, so the full stop is a problem. With `+` you must add every space and use `str()`. The f-string shows you the sentence.",
        ],
        visual: {
          kind: "code",
          code: 'name = "Ali"\nruns = 45\nprint(name, "scored", runs, "runs.")\nprint(name + " scored " + str(runs) + " runs.")\nprint(f"{name} scored {runs} runs.")',
          notes: ["", "", "Commas.", "Joining with +.", "An f-string."],
          output: "Ali scored 45 runs.\nAli scored 45 runs.\nAli scored 45 runs.",
        },
        check: {
          q: "x = 5. What does print(\"x is {x}\") show?",
          options: [
            ["x is {x}", "Yes. There is no f, so the gap is not filled."],
            ["x is 5", "It needs an f before the quote for that."],
          ],
          answer: 0,
        },
      },
      {
        title: "Sums fit in a gap",
        text: [
          "A gap can hold a sum as well as a name. It works just like a sum inside `print`: it is shown, and no box changes.",
        ],
        visual: {
          kind: "code",
          code: 'price = 120\nbags = 3\nprint(f"{bags} bags cost {price * bags} rupees.")\nprint(price)',
          notes: ["", "", "Worked out inside the gap.", "price is still 120."],
          output: "3 bags cost 360 rupees.\n120",
        },
      },
      {
        title: "Tidy decimals",
        text: [
          "Dividing often gives a very long number. Add `:.2f` after the value to show two decimal places. The 2 is how many you want.",
          "Only the display is rounded. The value in the box keeps all its digits.",
        ],
        visual: {
          kind: "code",
          code: 'share = 100 / 3\nprint(f"Each pays {share}")\nprint(f"Each pays {share:.2f}")',
          notes: ["", "Correct, but ugly.", "Two decimal places."],
          output: "Each pays 33.333333333333336\nEach pays 33.33",
        },
      },
    ],
    myth: {
      wrong: "Python fills in { } in any text.",
      right: "Only when there is an f in front of the quotes.",
    },
    realLife: "Your order 1204 is on its way, Sana. That message is one sentence with two gaps, sent to thousands of people.",
    recap: [
      "f\"...\" fills each { } with a value.",
      "A gap can hold a name or a sum.",
      "{x:.2f} shows two decimal places.",
    ],
  },

  "w05-boss": {
    question: "How do you build a program someone could really use?",
    whyNow:
      "This is your first complete program: values come in, work is done, answers go out. It uses input, conversion, variables and print, all from this world and the last. Nothing in it is new, so you can think about how the parts fit together.",
    scenes: [
      {
        title: "Input, process, output",
        text: [
          "Before you type anything, answer three questions. What do I need to **know**? What do I need to **work out**? What should I **show**?",
          "For the mango shop, you need to know the price, the weight and the money paid. You work out the bill and the change. You show both.",
        ],
        visual: { kind: "flow", steps: ["Input: price, kg, paid", "Process: bill, change", "Output: show both"] },
      },
      {
        title: "Try it by hand first",
        text: [
          "Pick easy numbers and do the sum yourself: 2 kg at Rs 150, paid with Rs 500. The bill is 300 and the change is 200.",
          "Now you know the right answer **before** the program runs. Without that you would just have to trust whatever appears.",
        ],
        visual: {
          kind: "code",
          code: 'price = 150\nkg = 2\npaid = 500\nbill = price * kg\nprint("Change:", paid - bill)',
          notes: ["Fixed numbers while you test.", "", "", "Stored, because you need it again.", "Needed once, so the sum can sit in print."],
          output: "Change: 200",
        },
        check: {
          q: "Your program gives change of -200. What is the most likely mistake?",
          options: [
            ["You wrote bill - paid instead of paid - bill", "Yes. Right numbers, wrong way round."],
            ["You forgot int()", "Taking text away from text gives a TypeError, not -200."],
          ],
          answer: 0,
        },
      },
      {
        title: "Then swap in the questions",
        text: [
          "When the sums are right, replace each fixed number with `int(input( ))`. If something breaks now, you know it is in the lines you just changed.",
        ],
        visual: {
          kind: "compare",
          left: { title: "While testing", body: "price = 150" },
          right: { title: "When it works", body: 'price = int(input("Price? "))' },
        },
      },
    ],
    myth: {
      wrong: "If it runs without an error, it works.",
      right: "It works when the answer matches one you worked out yourself.",
    },
    realLife: "The till at a shop does this hundreds of times a day: scan, multiply, add, subtract, print.",
    recap: [
      "Plan in three parts: input, process, output.",
      "Work one example out by hand first.",
      "Store what you need twice.",
    ],
  },

  "w09-l06": {
    question: "Print, store or return: where should the answer go?",
    whyNow:
      "In Variable Valley you saw that a sum can be shown or stored. Functions add the third choice, return. Now that you have used return once, it is the right moment to put all three side by side, because the next lessons depend on picking the right one.",
    scenes: [
      {
        title: "Same sum, three places",
        text: [
          "Inside `print`, the answer goes to the **screen**. After `=`, it goes into a **box**. After `return`, it goes back to **the line that called the function**.",
          "Think of asking a friend to work something out. They can shout the answer, write it in your notebook, or hand you a slip of paper. return is the slip.",
        ],
        visual: {
          kind: "code",
          code: "def bill(price, count):\n    total = price * count\n    print(\"Working it out\")\n    return total\n\nanswer = bill(50, 4)\nprint(answer)",
          notes: ["", "Stored in a box inside the function.", "Shown on the screen.", "Handed back.", "", "The slip arrives here and is stored.", "Now it is shown."],
          output: "Working it out\n200",
        },
      },
      {
        title: "Sums inside return",
        text: [
          "You can put a sum straight after `return`. It is worked out first, and then the answer is handed back. The two functions below do the same thing.",
          "The rules for types are the same as everywhere else. A `/` after return hands back a float.",
        ],
        visual: {
          kind: "code",
          code: "def double_long(n):\n    answer = n * 2\n    return answer\n\ndef double_short(n):\n    return n * 2\n\nprint(double_long(6), double_short(6))",
          notes: ["", "Store first,", "then hand back.", "", "", "Work out and hand back in one line.", "", "Both give 12."],
          output: "12 12",
        },
      },
      {
        title: "What comes back can be used again",
        text: [
          "A returned value behaves like a value you typed yourself. Store it, print it, or use it in another sum.",
          "A function that only prints gives nothing back. Python calls that nothing `None`, and you can't do maths with it.",
        ],
        visual: {
          kind: "code",
          code: "def shout_double(n):\n    print(n * 2)\n\nresult = shout_double(5)\nprint(result)",
          notes: ["", "Shown, but not handed back.", "", "10 appears, and nothing lands in result.", "So this shows None."],
          output: "10\nNone",
        },
        check: {
          q: "You want to add the answers of two functions together. What must they do?",
          options: [
            ["return their answers", "Yes. Then you can write first(3) + second(4)."],
            ["print their answers", "You would see both numbers, but your program would have two Nones to add."],
          ],
          answer: 0,
        },
      },
      {
        title: "return is also the end",
        text: [
          "When Python reaches `return`, it leaves the function at once. Lines below it do not run.",
          "Most functions should return their answer and leave the printing to the main program. Then the same function works for a screen, a file or another sum.",
        ],
        visual: {
          kind: "code",
          code: 'def add(a, b):\n    return a + b\n    print("Never shown")\n\nprint(add(2, 3))',
          notes: ["", "Leaves the function here.", "Python never gets this far.", "", ""],
          output: "5",
        },
      },
    ],
    myth: {
      wrong: "return and print do the same thing.",
      right: "print is for people looking at the screen. return is for the rest of your program.",
    },
    realLife: "A calculator app uses return inside, to pass answers from one part to the next. It prints only when it is time to show you the result.",
    recap: [
      "print shows, = keeps, return hands back.",
      "A sum can go straight after return.",
      "No return means you get None.",
    ],
  },
};
