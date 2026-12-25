import type { Lecture } from "../lectureTypes";

/** Worlds 7 to 10: loops, lists, functions and games in typed Python. */
export const BUILDING_LECTURES: Record<string, Lecture> = {
  "w07-l01": {
    question: "What can a loop do besides repeat?",
    whyNow:
      "In Loop Jungle you mostly used loops to do the same thing again. But the loop's counter is a variable, so you can calculate with it. Each pass can do something slightly different, and that makes loops far more useful.",
    scenes: [
      {
        title: "The counter is a variable",
        text: [
          "In `for n in range(1, 4)`, Python puts a new value in `n` before each pass. You can calculate with it like any other variable.",
          "So one line of code can produce many different results.",
        ],
        visual: {
          kind: "code",
          code: "for n in range(1, 4):\n    print(n * 10)",
          notes: ["n is 1, then 2, then 3.", "A different sum on each pass."],
          output: "10\n20\n30",
        },
      },
      {
        title: "Start, stop, step",
        text: [
          "`range` takes up to three numbers. **Start** is where to begin. **Stop** is the wall you never touch. **Step** is how far to jump each time.",
          "Give it one number and it is the stop, with the start at 0.",
        ],
        visual: {
          kind: "code",
          code: 'for n in range(4):\n    print(n, end=" ")\nprint()\nfor n in range(2, 6):\n    print(n, end=" ")\nprint()\nfor n in range(0, 10, 3):\n    print(n, end=" ")',
          notes: ["Only a stop. Starts at 0.", "end keeps the numbers on one row.", "Start a new row.", "Start and stop.", "", "", "Start, stop and step.", ""],
          output: "0 1 2 3 \n2 3 4 5 \n0 3 6 9",
        },
        check: {
          q: "Which range gives 5, 10, 15, 20?",
          options: [
            ["range(5, 21, 5)", "Yes. The wall is past 20, and the step is 5."],
            ["range(5, 20, 5)", "20 is the wall here, so you only reach 15."],
          ],
          answer: 0,
        },
      },
      {
        title: "Counting down",
        text: [
          "A negative step walks backwards. The wall is now at the bottom: `range(3, 0, -1)` stops before 0.",
          "Without the -1 you would get nothing at all. Python would start at 3, see that it is already past 0, and finish.",
        ],
        visual: {
          kind: "code",
          code: 'for n in range(3, 0, -1):\n    print(n)\nprint("Liftoff!")',
          notes: ["Start at 3, stop before 0, go down by 1.", "", "Outside the loop, so only once."],
          output: "3\n2\n1\nLiftoff!",
        },
      },
    ],
    myth: {
      wrong: "The loop variable is just there because Python wants it.",
      right: "It holds a new value on every pass. Using it is what makes each pass different.",
    },
    realLife:
      "Printing bus tickets 1 to 500 is one loop. The design repeats and the number changes.",
    recap: [
      "The loop variable changes on every pass.",
      "range(start, stop, step), and stop is never reached.",
      "Use a negative step to count down.",
    ],
  },

  "w07-l02": {
    question: "How does a loop draw a perfect shape?",
    whyNow:
      "Turtle is the robot from World 1 with a pen in its hand. We waited until now because shapes are drawn with loops. It also gives you something new: a bug in your loop that you can actually see.",
    scenes: [
      {
        title: "A pen that takes orders",
        text: [
          "The turtle has a position and a direction, just like the robot. `forward(70)` walks 70 steps and leaves a line. `right(90)` turns on the spot, now by any angle you like.",
          "`import turtle` fetches the drawing tools. Python keeps many tools in separate kits called **modules**, so that you load only what you need.",
        ],
        visual: { kind: "robot", size: 4, start: [0, 0, 0], program: "FFFRFFFRFFFRFFFR" },
      },
      {
        title: "Why the turns add up to 360",
        text: [
          "Walk around a building and come back to where you started, facing the same way. You have turned once all the way around: 360 degrees.",
          "It doesn't matter how many corners the building has. They share the 360 between them. So for a shape with equal sides, each turn is **360 divided by the number of sides**.",
        ],
        visual: {
          kind: "code",
          code: 'for sides in range(3, 7):\n    print(sides, "sides: turn", 360 // sides)',
          notes: ["Try 3, 4, 5 and 6 sides.", "// divides and gives a whole number."],
          output: "3 sides: turn 120\n4 sides: turn 90\n5 sides: turn 72\n6 sides: turn 60",
        },
        check: {
          q: "A shape has 8 equal sides. How much does the turtle turn at each corner?",
          options: [
            ["45 degrees", "Yes. 360 divided by 8."],
            ["90 degrees", "8 turns of 90 would go round twice. That draws a square on top of itself."],
          ],
          answer: 0,
        },
      },
      {
        title: "Why a triangle turns 120, not 60",
        text: [
          "The corner **inside** a triangle is 60 degrees, so many people write `right(60)` and get half a hexagon.",
          "The turtle does not measure the inside. It is walking straight ahead and must swing around to face the next side. That swing is the outside angle: 180 - 60 = 120.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Inside angle", body: "60 degrees\n\nWhat you measure on paper" },
          right: { title: "Turtle's turn", body: "120 degrees\n\nHow far it swings round" },
        },
      },
    ],
    myth: {
      wrong: "The turtle turns by the angle inside the corner.",
      right: "It turns by the outside angle, and all the turns add up to 360.",
    },
    realLife:
      "Machines that cut wood and metal, and printers that build plastic parts, follow instructions very much like forward and turn.",
    recap: [
      "import loads a kit of extra tools.",
      "One full trip round is 360 degrees.",
      "Turn = 360 divided by the number of sides.",
    ],
  },

  "w07-l03": {
    question: "How does a loop add up numbers it hasn't seen yet?",
    whyNow:
      "A loop on its own forgets each pass as soon as the next begins. To get one answer out of many passes, it needs a variable that survives. You know loops and you know score = score + 1. Together they make the most reused pattern in programming.",
    scenes: [
      {
        title: "Keep a running total",
        text: [
          "Imagine counting money from a pile of notes. You don't remember every note. You keep one number in your head and update it: 100, 150, 650.",
          "A variable that does this is called an **accumulator**. It holds the answer **so far**.",
        ],
        visual: {
          kind: "code",
          code: "total = 0\nfor n in range(1, 5):\n    total = total + n\n    print(n, total)\nprint(\"Final:\", total)",
          notes: ["Nothing added yet.", "n will be 1, 2, 3, 4.", "Old total plus this number.", "Peek at both on every pass.", "After the loop, it is complete."],
          output: "1 1\n2 3\n3 6\n4 10\nFinal: 10",
        },
      },
      {
        title: "Three places, three jobs",
        text: [
          "**Before** the loop, set the total to 0. **Inside**, add to it. **After**, use it. If one of these is in the wrong place, the answer is wrong.",
          "Setting the total to 0 inside the loop empties it on every pass, so you end up with only the last number.",
        ],
        visual: { kind: "flow", steps: ["Before: total = 0", "Inside: add to total", "After: print total"] },
        check: {
          q: "total = 0 is inside the loop by mistake. The numbers are 5, 8, 2. What prints at the end?",
          options: [
            ["2", "Yes. Every pass starts from 0 again, so only the last number is left."],
            ["15", "That is the correct total, but the reset keeps wiping it."],
            ["0", "After the last reset, 2 is still added."],
          ],
          answer: 0,
        },
      },
      {
        title: "The same pattern counts things",
        text: [
          "Add 1 instead of the number and you have a counter. Put it inside an `if` and it counts only what you care about.",
        ],
        visual: {
          kind: "code",
          code: "big = 0\nfor n in range(1, 7):\n    if n >= 4:\n        big = big + 1\nprint(big)",
          notes: ["None found yet.", "", "Is this one worth counting?", "Pushed in twice: inside the loop and inside the if.", ""],
          output: "3",
        },
      },
    ],
    myth: {
      wrong: "The loop remembers all the numbers it added.",
      right: "Only the running total is kept. Each number is gone after its pass.",
    },
    realLife:
      "The step counter on a phone starts at 0 at midnight and adds 1 for each step. It has no idea where you walked.",
    recap: [
      "Set to 0 before, add inside, use after.",
      "total = total + n adds. count = count + 1 counts.",
      "Never reset the total inside the loop.",
    ],
  },

  "w07-l04": {
    question: "What if you don't know how many times to repeat?",
    whyNow:
      "for needs the number of passes before it starts. But how many guesses will a player need? Nobody knows. while repeats on a condition, and you spent all of Decision Desert learning to write those.",
    scenes: [
      {
        title: "Two kinds of repeating",
        text: [
          "\"Do ten push-ups\" has a count. \"Stir until it's smooth\" has a condition. You need both kinds in life, and in code.",
          "Use `for` when you can say how many. Use `while` when you can only say **until when**.",
        ],
        visual: {
          kind: "compare",
          left: { title: "for", body: "Known count\n\nPrint 5 tickets" },
          right: { title: "while", body: "Known condition\n\nKeep going while there is fuel" },
        },
      },
      {
        title: "An if that comes back",
        text: [
          "`while` checks its question. If it is `True`, it runs the inside and then goes back up to ask again. When the answer is `False`, it moves on.",
          "Follow `fuel` as you read: 3, 2, 1, 0. At 0 the question fails.",
        ],
        visual: {
          kind: "code",
          code: 'fuel = 3\nwhile fuel > 0:\n    print("Fuel:", fuel)\n    fuel = fuel - 1\nprint("Empty!")',
          notes: ["Set up the thing you will check.", "Checked before every pass.", "", "Move closer to stopping.", "Runs when the question is False."],
          output: "Fuel: 3\nFuel: 2\nFuel: 1\nEmpty!",
        },
      },
      {
        title: "The loop that never ends",
        text: [
          "Leave out `fuel = fuel - 1` and `fuel` is 3 forever. The question is always `True`, so the program never stops. This is an **infinite loop**. If it happens here, press Stop. Nothing is damaged.",
          "Before you run any `while`, ask: which line in here will one day make the condition `False`?",
        ],
        check: {
          q: "n = 1, then while n < 10: and inside it n = n - 1. What happens?",
          options: [
            ["It runs forever", "Yes. n goes 0, -1, -2, moving away from 10, so the condition stays True."],
            ["It runs 9 times", "That would be n = n + 1. This one moves the wrong way."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "while stops the moment the condition becomes False.",
      right: "It checks only at the top. The rest of that pass finishes first.",
    },
    realLife:
      "A lift door stays open while something is in the way. Nobody told it how many seconds that would take.",
    recap: [
      "for: you know how many. while: you know until when.",
      "The condition is checked before each pass.",
      "Something inside must move it towards False.",
    ],
  },

  "w07-l05": {
    question: "Why are the first and last passes the ones that go wrong?",
    whyNow:
      "You have now written enough loops to have been caught out at least once. Loop Jungle taught you that range stops early. Here you learn a method for checking any loop, before the cricket project where one missed ball ruins the score.",
    scenes: [
      {
        title: "Off by one",
        text: [
          "An **off-by-one** bug means the loop ran once too often or once too few. It is one of the most common bugs in the world, and professionals still make it.",
          "It is easy to miss because the output looks nearly right. Six of the seven days are there, and your eyes fill in the last one.",
        ],
        visual: {
          kind: "compare",
          left: { title: "One too few", body: "range(1, 7)\n\n1 2 3 4 5 6" },
          right: { title: "Correct for a week", body: "range(1, 8)\n\n1 2 3 4 5 6 7" },
        },
      },
      {
        title: "Check the ends, then the count",
        text: [
          "Ask three things. What is the **first** value? What is the **last**? **How many** are there? For `range(a, b)`, the count is `b - a`.",
          "Then try it with something tiny. If it works for 1 item and for 3 items, it will probably work for 300.",
        ],
        visual: {
          kind: "code",
          code: 'count = 0\nfor day in range(1, 8):\n    count += 1\nprint("Last:", day)\nprint("How many:", count)',
          notes: ["", "8 - 1 is 7, so expect seven passes.", "Count each pass.", "After the loop, day still holds its last value.", ""],
          output: "Last: 7\nHow many: 7",
        },
      },
      {
        title: "< or <= in a while loop",
        text: [
          "In a `while` loop, this bug hides in the comparison. `n < 4` leaves 4 out. `n <= 4` lets it in.",
          "It is the same edge question the castle guard faced: does exactly 4 count?",
        ],
        visual: {
          kind: "code",
          code: "n = 1\nwhile n <= 4:\n    print(n)\n    n = n + 1",
          notes: ["", "4 is allowed in.", "", "Becomes 5, and the loop stops."],
          output: "1\n2\n3\n4",
        },
        check: {
          q: "You need every number from start to end, including end. Which one?",
          options: [
            ["range(start, end + 1)", "Yes. Push the wall one past the end."],
            ["range(start, end)", "This leaves out end itself."],
            ["range(start + 1, end + 1)", "Now you have lost the start instead."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "If the output looks about right, the loop is fine.",
      right: "Check the first value, the last value and the count. Nearly right is wrong.",
    },
    realLife:
      "If you stay in a hotel from the 3rd to the 6th, you pay for 3 nights but you are there on 4 different days. Booking systems must get this right.",
    recap: [
      "Look at the first, the last and the count.",
      "range(a, b) has b - a values.",
      "To include the end, use end + 1 or <=.",
    ],
  },

  "w07-boss": {
    question: "How can one loop answer two questions at the same time?",
    whyNow:
      "An over is always six balls, so you know it is a for loop. The runs need a total, and the boundaries need a counter with an if. Every idea in this world is used, and choosing the right one is now your job.",
    scenes: [
      {
        title: "One loop, two boxes",
        text: [
          "You could go through the balls once for runs and once more for boundaries. But input arrives only once: after you read a ball, it is gone.",
          "So collect everything you need as each ball goes by. Two questions means two accumulators, both set to 0 before the loop.",
        ],
        visual: {
          kind: "code",
          code: 'runs = 0\nfours = 0\nfor ball in range(3):\n    r = int(input())\n    runs = runs + r\n    if r >= 4:\n        fours = fours + 1\nprint(runs, fours)',
          notes: ["Total runs so far.", "Boundaries so far.", "Just 3 balls in this example.", "Store it: we need it twice.", "Every ball adds its runs.", "Only big hits get counted.", "", ""],
          stdin: ["1", "4", "6"],
          output: "11 2",
        },
      },
      {
        title: "Read once, use many times",
        text: [
          "`r = int(input())` stores the ball so both lines can use it. If you wrote `int(input())` twice, you would read **two different balls** on every pass.",
        ],
        check: {
          q: "Where should runs = runs + r go?",
          options: [
            ["In the loop, but outside the if", "Yes. Every ball counts towards the runs."],
            ["Inside the if", "Then singles and twos would never be added."],
            ["After the loop", "By then r holds only the last ball."],
          ],
          answer: 0,
        },
        visual: {
          kind: "compare",
          left: { title: "Every ball", body: "runs = runs + r" },
          right: { title: "Only some balls", body: "if r >= 4:\n    fours = fours + 1" },
        },
      },
    ],
    myth: {
      wrong: "Each question needs its own loop.",
      right: "One pass over the data can fill several boxes at once.",
    },
    realLife:
      "Live scoreboards work like this. A ball comes in, and runs, balls, boundaries and run rate are all updated from that single event.",
    recap: [
      "One accumulator for each question.",
      "Read a value once and store it.",
      "Decide which lines run for every item, and which only for some.",
    ],
  },

  "w08-l01": {
    question: "Where do you put fifty names?",
    whyNow:
      "Your loops can now handle hundreds of values, but you have nowhere to keep them. In the cricket project each ball vanished after it was added. Lists let you keep everything, and they are waiting for the loops you already know.",
    scenes: [
      {
        title: "One name, many values",
        text: [
          "With separate variables you would need `student1`, `student2` and so on up to `student50`. You couldn't loop over them, and a new student would mean new code.",
          "A **list** is one variable that holds many values in order. Square brackets hold the list, and commas separate the items.",
        ],
        visual: {
          kind: "code",
          code: 'fruits = ["mango", "guava", "dates"]\nprint(fruits)',
          notes: ["Three strings in one list. Each needs its own quotes.", ""],
          output: "['mango', 'guava', 'dates']",
        },
      },
      {
        title: "Ask how many there are",
        text: [
          "`len( )` is short for length. It counts the items, so you never have to. If the list grows tomorrow, `len` will still be right.",
          "An empty list, `[]`, is a real list with a length of 0. It is a common starting point, like an empty shopping bag.",
        ],
        visual: {
          kind: "code",
          code: 'fruits = ["mango", "guava", "dates"]\nprint(len(fruits))\nprint(len([]))',
          notes: ["", "Three items.", "Nothing inside yet."],
          output: "3\n0",
        },
        check: {
          q: "What is len([\"red, green, blue\"])?",
          options: [
            ["1", "Yes. There is one pair of quotes, so it is one long string."],
            ["3", "The commas are inside the quotes, so they are just part of the text."],
          ],
          answer: 0,
        },
      },
      {
        title: "Order is kept",
        text: [
          "A list remembers the order you put things in. That makes it right for a queue, a playlist or the balls in an over.",
          "Items can repeat too. `[4, 4, 6]` has three items, because two of the balls were fours.",
        ],
      },
    ],
    myth: {
      wrong: "A list is just several variables stuck together.",
      right: "It is one value with one name. You can pass it around, measure it and loop over it.",
    },
    realLife:
      "A playlist, a class register, a chat history and a shopping basket are all lists.",
    recap: [
      "Square brackets make a list, commas separate items.",
      "len() tells you how many.",
      "Order is kept, and repeats are allowed.",
    ],
  },

  "w08-l02": {
    question: "Why is the first item number 0?",
    whyNow:
      "You can store many values, so now you need to get one back out. It is worth a whole lesson because Python numbers items from 0. If that isn't clear now, the next three lessons will feel random.",
    scenes: [
      {
        title: "An index is a distance",
        text: [
          "The number in square brackets is an **index**. Don't read it as \"which one\". Read it as \"how far from the start\".",
          "The first item is 0 steps from the start. The second is 1 step away. Seen like that, starting at 0 is quite sensible.",
        ],
        visual: {
          kind: "boxes",
          boxes: [
            { name: "0", value: '"samosa"', note: "0 steps in" },
            { name: "1", value: '"jalebi"', note: "1 step in" },
            { name: "2", value: '"pakora"', note: "2 steps in" },
          ],
        },
      },
      {
        title: "Counting back from the end",
        text: [
          "`snacks[-1]` is the last item, however long the list is. `snacks[-2]` is the one before it.",
          "This is handy when you don't know the length, such as getting the newest message in a chat.",
        ],
        visual: {
          kind: "code",
          code: 'snacks = ["samosa", "jalebi", "pakora"]\nprint(snacks[0])\nprint(snacks[-1])\nsnacks[1] = "barfi"\nprint(snacks)',
          notes: ["", "First item.", "Last item.", "You can replace an item in the same way.", ""],
          output: "samosa\npakora\n['samosa', 'barfi', 'pakora']",
        },
      },
      {
        title: "One step past the end",
        text: [
          "A list of 3 has indexes 0, 1 and 2. There is no 3. Asking for it gives an `IndexError`.",
          "So the last index is always the length **minus 1**. This is the off-by-one bug from World 7 in new clothes.",
        ],
        visual: {
          kind: "code",
          code: 'snacks = ["samosa", "jalebi", "pakora"]\nprint(snacks[3])',
          notes: ["Indexes 0, 1 and 2.", "Nothing lives there."],
          output: "",
          error: "IndexError",
        },
        check: {
          q: "A list has 10 items. What is the index of the last one?",
          options: [
            ["9", "Yes. They run from 0 to 9. You could also use -1."],
            ["10", "10 is one step past the end, so you'd get an IndexError."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "items[1] is the first item.",
      right: "items[0] is first. The index is the distance from the start.",
    },
    realLife:
      "In many buildings the ground floor is 0 and the first floor is one flight up. The lift counts floors the way Python counts items.",
    recap: [
      "The index is the distance from the start.",
      "The first is [0]. The last is [-1].",
      "The last index is the length minus 1.",
    ],
  },

  "w08-l03": {
    question: "How does a list grow while the program is running?",
    whyNow:
      "So far you typed every item before the program started. Real lists fill up as things happen: messages arrive, goods go in a basket. You can already reach items by index, so now you can start changing the list itself.",
    scenes: [
      {
        title: "Asking a list to do something",
        text: [
          "`bag.append(\"ruler\")` reads as: bag, please add ruler. The dot connects the list to an action it knows how to do. Actions like this are called **methods**.",
          "`append` always adds at the **end**. It is like joining the back of a queue.",
        ],
        visual: {
          kind: "code",
          code: 'bag = ["book", "pen"]\nbag.append("ruler")\nprint(bag)\nbag.remove("pen")\nprint(bag)',
          notes: ["", "Goes on the end.", "", "Finds pen and takes it out.", "The gap closes up."],
          output: "['book', 'pen', 'ruler']\n['book', 'ruler']",
        },
      },
      {
        title: "Everything shuffles up",
        text: [
          "When you remove an item, the ones after it move forward to fill the gap. `ruler` was at index 2, and now it is at index 1.",
          "So don't rely on an index you worked out before removing something.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Before", body: "0 book\n1 pen\n2 ruler" },
          right: { title: "After removing pen", body: "0 book\n1 ruler" },
        },
        check: {
          q: "q = [\"a\", \"b\", \"c\"]. After q.remove(\"a\"), what is q[0]?",
          options: [
            ["b", "Yes. Everyone moved forward one place."],
            ["Nothing, the space is empty", "Lists never keep gaps. The rest move up."],
          ],
          answer: 0,
        },
      },
      {
        title: "Don't store what append gives back",
        text: [
          "`append` changes the list itself and returns nothing useful. If you write `bag = bag.append(\"cap\")`, you replace your list with `None`, Python's word for \"nothing\".",
          "Just write `bag.append(\"cap\")` on a line of its own.",
        ],
        visual: {
          kind: "code",
          code: 'bag = ["book"]\nbag = bag.append("cap")\nprint(bag)',
          notes: ["", "Mistake: the list has been replaced.", "The whole list is gone."],
          output: "None",
        },
      },
    ],
    myth: {
      wrong: "I need bag = bag.append(item) to save the change.",
      right: "append changes the list directly. Assigning the result destroys your list.",
    },
    realLife:
      "An online basket is a list. Add to basket appends. The bin icon removes.",
    recap: [
      "append adds to the end.",
      "remove takes an item out and closes the gap.",
      "Neither needs an = sign.",
    ],
  },

  "w08-l04": {
    question: "How do you do something to every item, however many there are?",
    whyNow:
      "This is what World 7 and World 8 have been building towards. A list holds many things and a loop repeats. Put together, a few lines can handle three items or three million, and you never have to know which.",
    scenes: [
      {
        title: "for can walk along a list",
        text: [
          "`for` does not need `range`. Give it a list and it hands you the items one by one.",
          "Read this aloud: \"for each name in names\". Using a plural for the list and a singular for the item keeps your code readable.",
        ],
        visual: {
          kind: "code",
          code: 'names = ["Sana", "Bilal"]\nfor name in names:\n    print("Hi", name)',
          notes: ["Plural for the list.", "Singular for one item.", "name holds the item itself, not its index."],
          output: "Hi Sana\nHi Bilal",
        },
      },
      {
        title: "Your old patterns still work",
        text: [
          "The accumulator from World 7 fits straight in. The only difference is where the values come from: a list, not `range`.",
        ],
        visual: {
          kind: "code",
          code: 'prices = [50, 80, 70]\ntotal = 0\nfor p in prices:\n    total = total + p\nprint("Total:", total)',
          notes: ["", "Before.", "Each price in turn.", "Inside.", "After."],
          output: "Total: 200",
        },
        check: {
          q: "The list is empty: prices = []. What does this program print?",
          options: [
            ["Total: 0", "Yes. The loop has nothing to do, so total stays at 0."],
            ["An error", "Looping over an empty list is fine. It just makes zero passes."],
          ],
          answer: 0,
        },
      },
      {
        title: "Item or index?",
        text: [
          "Loop over the items when you only need the values, which is most of the time. It is shorter, and you cannot go past the end.",
          "Use `range(len(items))` when the **position** matters, for example to print a numbered list.",
        ],
        visual: {
          kind: "code",
          code: 'books = ["Python", "Maths"]\nfor i in range(len(books)):\n    print(i + 1, books[i])',
          notes: ["", "i is a position: 0, then 1.", "Use the position for the number and to find the item."],
          output: "1 Python\n2 Maths",
        },
      },
    ],
    myth: {
      wrong: "In for p in prices, p is the position.",
      right: "p is the item itself. You only get positions if you loop over range(len(prices)).",
    },
    realLife:
      "When your phone shows 200 contacts, a loop goes through the list and draws one row for each.",
    recap: [
      "for item in items gives you each item in turn.",
      "Totals and counters work the same as before.",
      "Use indexes only when the position matters.",
    ],
  },

  "w08-boss": {
    question: "How do you collect information first and use it later?",
    whyNow:
      "In the cricket project you had to use each ball the moment it arrived. A library must first gather the books and then show them. This is the first time you will use a loop to fill a list and another loop to read it.",
    scenes: [
      {
        title: "Collect, then use",
        text: [
          "The first loop reads input and appends. The second loop goes through the finished list. Keeping the two jobs apart makes each one easy.",
          "It also gives you choices. Once the books are stored, you can count, sort or search them without asking the user again.",
        ],
        visual: { kind: "flow", steps: ["Start with an empty list", "Loop: read and append", "Loop: print each one", "Print the count"] },
      },
      {
        title: "Start empty, outside the loop",
        text: [
          "`books = []` is the list version of `total = 0`, and the same rule applies. Put it inside the loop and you empty the shelf before adding every book.",
        ],
        visual: {
          kind: "code",
          code: 'books = []\nfor i in range(2):\n    books.append(input())\nfor b in books:\n    print("-", b)\nprint("Total:", len(books))',
          notes: ["Empty shelf. Once, before the loop.", "Two books in this example.", "Read one and put it on the shelf.", "A second loop, over the finished list.", "", "len knows the count."],
          stdin: ["Python", "Art"],
          output: "- Python\n- Art\nTotal: 2",
        },
        check: {
          q: "Why print len(books) and not just the number 2?",
          options: [
            ["It stays right if the number of books changes", "Yes. Let the program count, so the message can't become wrong."],
            ["You can't print a plain number", "You can. It would just be wrong as soon as someone adds a book."],
          ],
          answer: 0,
        },
      },
      {
        title: "Searching, and tidy titles",
        text: [
          "`in` asks whether something is in a list. The answer is `True` or `False`, so it fits straight into an `if`. It works on text too: `\"cat\" in \"category\"` is True.",
          "`.upper()` is a method that belongs to text. It gives you a copy in capital letters. The original stays as it was.",
        ],
        visual: {
          kind: "code",
          code: "books = [\"Python\", \"Art\"]\nif \"Art\" in books:\n    print(\"Found!\")\nprint(\"Maths\" in books)\ntitle = \"pylo\"\nprint(title.upper())\nprint(title)",
          notes: ["", "Is Art in the list? True.", "", "Not in the list.", "", "A copy in capitals.", "title itself has not changed."],
          output: "Found!\nFalse\nPYLO\npylo",
        },
        check: {
          q: "Is \"art\" in [\"Python\", \"Art\"]?",
          options: [
            ["No", "Right. Small a and capital A are different letters."],
            ["Yes", "in needs an exact match, including capital letters."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "Reading and printing should always happen in the same loop.",
      right: "Keep them apart when you need all the data before you can use it.",
    },
    realLife:
      "A school first collects everyone's marks and only then works out positions. You can't name who came first until the last mark is in.",
    recap: [
      "Create the empty list before the loop.",
      "One loop to fill, another to use.",
      "Let len() count for you.",
    ],
  },

  "w09-l01": {
    question: "How do you teach Python a new word?",
    whyNow:
      "Your programs are now long enough to be hard to read. Loops remove repeats that sit next to each other, but not repeats scattered around a program. Functions do that. They also let you give a job a name, and this is how programs get big without becoming a mess.",
    scenes: [
      {
        title: "Give a job a name",
        text: [
          "You already use functions: `print`, `len`, `input`. Somebody wrote the steps, and you just use the name.",
          "With `def` you make your own. The first line gives the name, and the pushed-in lines are the job.",
        ],
        visual: {
          kind: "code",
          code: 'def cheer():\n    print("Go Team!")\n\ncheer()\ncheer()',
          notes: ["def means define. The name is cheer.", "The job.", "", "Do the job.", "Do it again."],
          output: "Go Team!\nGo Team!",
        },
      },
      {
        title: "Writing a recipe is not cooking",
        text: [
          "When Python reads `def`, it stores the steps and moves on. Nothing inside runs until you **call** the function: its name, followed by brackets.",
          "So a program with only a `def` prints nothing. A recipe book on a shelf has never fed anyone.",
        ],
        visual: {
          kind: "code",
          code: 'def cheer():\n    print("Go Team!")\n\nprint("Start")\ncheer()\nprint("End")',
          notes: ["Stored, not run.", "", "", "The first thing you see.", "Jump up, do the job, come back.", "Carry on from here."],
          output: "Start\nGo Team!\nEnd",
        },
        check: {
          q: "You write cheer without the brackets. What happens?",
          options: [
            ["Nothing is printed", "Right. You mentioned the function but did not call it."],
            ["It prints Go Team!", "The brackets are what makes it run."],
          ],
          answer: 0,
        },
      },
      {
        title: "The real benefit is fewer things to think about",
        text: [
          "Once `cheer` works, you can forget **how** it works. You only need to remember **what** it does.",
          "That frees your mind for the bigger problem. No one can hold a thousand lines in their head, but ten good names are easy.",
        ],
      },
    ],
    myth: {
      wrong: "The code inside def runs when Python reaches it.",
      right: "Python only stores it. It runs when you call it by name with brackets.",
    },
    realLife:
      "A coach shouts \"formation B!\" and eleven players know what to do. One name stands for a whole plan.",
    recap: [
      "def stores a job under a name.",
      "name() runs it.",
      "Good names let you stop thinking about the details.",
    ],
  },

  "w09-l02": {
    question: "How can one function do many slightly different jobs?",
    whyNow:
      "cheer() always does exactly the same thing. That is limited. Most jobs are the same each time apart from one detail, such as whose name to greet. Parameters let you leave a gap for that detail.",
    scenes: [
      {
        title: "Leave a gap to fill in",
        text: [
          "A wedding card says \"Dear ______\". The card is printed once, and the name is written in for each guest.",
          "In `def greet(name):`, `name` is that gap. It is called a **parameter**. The value you put in when calling, such as `\"Amina\"`, is the **argument**.",
        ],
        visual: {
          kind: "code",
          code: 'def greet(name):\n    print("Salam,", name)\n\ngreet("Amina")\ngreet("Bilal")',
          notes: ["name is the gap.", "Use the gap like a variable.", "", "name is Amina for this call.", "name is Bilal for this one."],
          output: "Salam, Amina\nSalam, Bilal",
        },
      },
      {
        title: "Two gaps are filled in order",
        text: [
          "With two parameters, the first argument goes in the first gap and the second in the second. Python matches them by position, not by meaning.",
          "Swap them and you may get a wrong answer with no error at all.",
        ],
        visual: {
          kind: "code",
          code: "def take_away(a, b):\n    print(a - b)\n\ntake_away(10, 3)\ntake_away(3, 10)",
          notes: ["Two gaps.", "", "", "a is 10, b is 3.", "a is 3, b is 10."],
          output: "7\n-7",
        },
      },
      {
        title: "The number of values must match",
        text: [
          "If a function has two gaps and you give one value, Python can't guess the other. You get a `TypeError` saying which one is missing.",
        ],
        visual: {
          kind: "code",
          code: "def add(a, b):\n    print(a + b)\n\nadd(5)",
          notes: ["Needs two.", "", "", "Got one. Python stops."],
          output: "",
          error: "TypeError",
        },
        check: {
          q: "Which job would benefit most from a parameter?",
          options: [
            ["Drawing squares of different sizes", "Yes. Same steps every time, and only the size changes."],
            ["Printing the same school motto", "Nothing changes between calls, so there is no gap to fill."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "The parameter must have the same name as the variable I pass in.",
      right: "Names don't need to match. Only the order matters.",
    },
    realLife:
      "A juice machine has one set of steps and a slot for the fruit. Mango in, mango juice out. Nobody builds a new machine for each fruit.",
    recap: [
      "A parameter is a gap in the function.",
      "An argument is the value that fills it.",
      "They match up by position.",
    ],
  },

  "w09-l03": {
    question: "What is the difference between showing an answer and giving it back?",
    whyNow:
      "Your functions can take values in, but so far they only print. A printed answer is for people, and your program can't use it. return completes the picture. It is the idea learners mix up most in this world, so take your time.",
    scenes: [
      {
        title: "Shouting it, or handing it over",
        text: [
          "You ask a friend for the price of milk. If they shout it across the shop, everyone hears, but you have nothing in your hand. If they write it on a slip and give it to you, you can use it.",
          "`print` shouts. `return` hands over the slip.",
        ],
        visual: {
          kind: "compare",
          left: { title: "print", body: "Shows it to people\n\nThe program gets nothing" },
          right: { title: "return", body: "Gives it to the program\n\nNothing appears on screen" },
        },
      },
      {
        title: "The call turns into the answer",
        text: [
          "When `square(5)` returns 25, you can imagine the words `square(5)` being replaced by 25. So you can store it, add to it or print it.",
        ],
        visual: {
          kind: "code",
          code: "def square(n):\n    return n * n\n\nans = square(5)\nprint(ans + 1)\nprint(square(3) + square(4))",
          notes: ["", "Work it out and hand it back.", "", "Becomes ans = 25.", "25 + 1", "9 + 16"],
          output: "26\n25",
        },
      },
      {
        title: "What if you forget return?",
        text: [
          "A function without `return` gives back `None`. The answer appears on the screen, so it **looks** as if it worked. The trouble begins when you try to use it.",
          "`return` also ends the function immediately. Lines after it never run.",
        ],
        visual: {
          kind: "code",
          code: "def square(n):\n    print(n * n)\n\nans = square(5)\nprint(ans)",
          notes: ["", "Shown on screen, but not handed back.", "", "25 appears. ans gets None.", "Nothing useful was stored."],
          output: "25\nNone",
        },
        check: {
          q: "You need the area of a room to work out the cost of tiles. Should area() print or return?",
          options: [
            ["return", "Yes. The program needs the number for the next sum."],
            ["print", "You would see it, but the next calculation could not use it."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "print and return do the same thing.",
      right: "print is for the person watching. return is for the rest of your program.",
    },
    realLife:
      "A calculator app shows you the answer, but when you press + it also uses that answer in the next sum. It was kept, not just displayed.",
    recap: [
      "return hands a value back to the caller.",
      "The call is replaced by that value.",
      "Without return, you get None.",
    ],
  },

  "w09-l04": {
    question: "Why can't I use a variable I just made inside a function?",
    whyNow:
      "Now that you write functions with their own working inside, you will soon hit a NameError that seems unfair. The rule behind it is called scope. It makes sense only once you know return, because return is the way around it.",
    scenes: [
      {
        title: "What happens inside stays inside",
        text: [
          "A variable made in a function is **local**. It appears when the function is called and disappears when the function ends.",
          "Think of rough work on scrap paper. You hand in the answer and the scrap paper goes in the bin.",
        ],
        visual: {
          kind: "code",
          code: "def calc():\n    bonus = 10\n    return bonus + 5\n\nprint(calc())\nprint(bonus)",
          notes: ["", "Exists only in here.", "Hand back the answer.", "", "Fine: we use what was returned.", "bonus is long gone."],
          output: "15",
          error: "NameError",
        },
      },
      {
        title: "This is a safety feature",
        text: [
          "Imagine every function shared one big pile of variables. Your `total` and someone else's `total` would overwrite each other, and you would have to know every name in the whole program.",
          "With local variables, you can use simple names without worrying about what happens elsewhere.",
        ],
        visual: {
          kind: "code",
          code: "def add_bonus():\n    score = 100\n\nscore = 5\nadd_bonus()\nprint(score)",
          notes: ["", "A separate, local score.", "", "The outside score.", "Changes only its own copy.", "The outside one is untouched."],
          output: "5",
        },
        check: {
          q: "How should a function change the outside score?",
          options: [
            ["Return the new value and store it: score = add_bonus(score)", "Yes. In through the parameter, out through return."],
            ["Just use the same variable name inside", "That makes a new local variable with the same name."],
          ],
          answer: 0,
        },
      },
      {
        title: "In by parameter, out by return",
        text: [
          "Think of a function as a room with one door in and one door out. Values come in as arguments and leave through `return`.",
          "If you stick to those two doors, you can understand a function by reading only that function.",
        ],
        visual: { kind: "flow", steps: ["Arguments go in", "Local work happens", "return sends one answer out"] },
      },
    ],
    myth: {
      wrong: "Using the same name inside and outside means the same variable.",
      right: "Setting it inside makes a separate local one. They only share a name.",
    },
    realLife:
      "Two classes can each have a student called Ali. When a teacher calls Ali, everyone knows it means the one in this room.",
    recap: [
      "Variables made in a function are local to it.",
      "This stops functions from damaging each other.",
      "In by parameter, out by return.",
    ],
  },

  "w09-l05": {
    question: "How do you start a problem that feels too big?",
    whyNow:
      "You now have all the parts of a function. This lesson is about when to make one. You split up a route in World 1 and a plan into three parts in Variable Valley. Functions let you do the same splitting in the code itself.",
    scenes: [
      {
        title: "Keep splitting until it's easy",
        text: [
          "\"Make a shop bill\" is hard to start. \"Multiply price by quantity\" is easy. Breaking a big job into small ones is called **decomposition**.",
          "Keep splitting until you look at a piece and think: I know how to do that. Then write that piece as a function.",
        ],
        visual: { kind: "flow", steps: ["Make a bill", "Find the subtotal", "Take off the discount", "Show the result"] },
      },
      {
        title: "One function, one job",
        text: [
          "Describe your function in a single sentence. If you need the word **and**, it is probably two functions.",
          "Small functions can be tested alone. If the bill is wrong, you check `subtotal` and then `discount`, and you know which one is guilty.",
        ],
        visual: {
          kind: "code",
          code: "def subtotal(price, qty):\n    return price * qty\n\ndef discount(amount):\n    if amount >= 500:\n        return amount - 50\n    return amount\n\nprint(subtotal(200, 3))\nprint(discount(600))\nprint(discount(499))",
          notes: ["One job: multiply.", "", "", "One job: take money off.", "", "", "Reached only when the if was False.", "", "Test the first alone.", "Test the second alone.", "And on the other side of the edge."],
          output: "600\n550\n499",
        },
      },
      {
        title: "Join them like pipes",
        text: [
          "What one function returns can go straight into another. Read `discount(subtotal(200, 3))` from the **inside out**: first the subtotal, then the discount.",
        ],
        visual: {
          kind: "code",
          code: "def add_one(n):\n    return n + 1\n\ndef double(n):\n    return n * 2\n\nprint(double(add_one(4)))\nprint(add_one(double(4)))",
          notes: ["", "", "", "", "", "", "4, then 5, then 10.", "4, then 8, then 9."],
          output: "10\n9",
        },
        check: {
          q: "Which is the best single job for one function?",
          options: [
            ["Work out the change", "Yes. One clear job with one answer."],
            ["Read the prices, work out the bill and print a receipt", "That is three jobs. Each deserves its own function."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "I should understand the whole solution before I start.",
      right: "Find one piece you can do. Finishing it usually shows you the next one.",
    },
    realLife:
      "Nobody cooks \"a wedding dinner\". One person does rice, one does meat, one does sweets, and each can be tasted separately.",
    recap: [
      "Split until each piece feels easy.",
      "One function, one job, one sentence.",
      "Read nested calls from the inside out.",
    ],
  },

  "w09-boss": {
    question: "How do small parts turn into something beautiful?",
    whyNow:
      "Multan's tiles are made by drawing one shape well and repeating it with a turn. That is a function inside a loop. You learned turtle in World 7 and functions here, and this is the first project where one makes the other much simpler.",
    scenes: [
      {
        title: "Build a tool, then use the tool",
        text: [
          "First write `draw_square(size)` and test it on its own. From then on you own a new command, as real as `forward`.",
          "The pattern then becomes a short thought: draw a square, turn a bit, repeat.",
        ],
        visual: {
          kind: "compare",
          left: { title: "The tool", body: "def draw_square(size):\n    for _ in range(4):\n        turtle.forward(size)\n        turtle.right(90)" },
          right: { title: "Using it", body: "for _ in range(4):\n    draw_square(60)\n    turtle.right(90)" },
        },
      },
      {
        title: "A loop calling a loop",
        text: [
          "Every pass of the outer loop runs the whole square, which has four passes of its own. So 4 squares of 4 sides is 16 lines.",
          "The underscore `_` in `for _ in range(4)` is a name people use when they don't need the counter.",
        ],
        visual: {
          kind: "code",
          code: "def square_lines():\n    lines = 0\n    for _ in range(4):\n        lines = lines + 1\n    return lines\n\ntotal = 0\nfor _ in range(4):\n    total = total + square_lines()\nprint(total)",
          notes: ["Counts lines instead of drawing them.", "", "Four sides.", "", "", "", "", "Four squares.", "Four more each time.", ""],
          output: "16",
        },
        check: {
          q: "You want 6 squares spread evenly in a full circle. How far do you turn between them?",
          options: [
            ["60 degrees", "Yes. 360 divided by 6, the same rule as corners."],
            ["90 degrees", "Six turns of 90 is 540, so some squares would land on top of others."],
          ],
          answer: 0,
        },
      },
      {
        title: "Leave things as you found them",
        text: [
          "After four turns of 90, the turtle faces the way it started. That is why the squares line up.",
          "If `draw_square` ended facing somewhere odd, every later square would be crooked. A good tool tidies up after itself.",
        ],
      },
    ],
    myth: {
      wrong: "Complicated pictures need complicated code.",
      right: "Many come from a simple shape, a loop and a turn.",
    },
    realLife:
      "The blue tiles of Multan, truck borders and ralli quilts all repeat one motif with careful turns.",
    recap: [
      "Write and test the small tool first.",
      "A loop that calls a function multiplies its work.",
      "End where you began, so repeats line up.",
    ],
  },

  "w10-l01": {
    question: "How can a machine that follows orders do something surprising?",
    whyNow:
      "You learned in lesson one that the same program gives the same result every time. Games would be dull that way. Now that you can write complete programs, you can add chance, and also learn how to test a program that changes each time.",
    scenes: [
      {
        title: "Rolling a die in code",
        text: [
          "`random` is a module, like `turtle`. `random.randint(1, 6)` gives a whole number from 1 to 6.",
          "Watch out: `randint` **includes** both ends. This is different from `range`, which leaves out the last number.",
        ],
        visual: {
          kind: "compare",
          left: { title: "range(1, 6)", body: "1 2 3 4 5\n\n6 is left out" },
          right: { title: "randint(1, 6)", body: "One of 1 2 3 4 5 6\n\n6 can happen" },
        },
      },
      {
        title: "Roll once and keep it",
        text: [
          "Every call to `randint` is a **new** roll. If you call it twice, once to check and once to print, you may check one number and show another.",
          "Roll once, store the result, and use the variable from then on.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Two different rolls", body: "if randint(1, 6) == 6:\n    print(randint(1, 6))" },
          right: { title: "One roll, used twice", body: "roll = randint(1, 6)\nif roll == 6:\n    print(roll)" },
        },
        check: {
          q: "In the left version, could the program print 2?",
          options: [
            ["Yes, the second call rolls again", "Right. The 6 it checked was never saved."],
            ["No, it only prints when it is 6", "It checked a 6, but then it printed a brand new roll."],
          ],
          answer: 0,
        },
      },
      {
        title: "Let Python pick from a list",
        text: [
          "`random.choice( )` takes a list and gives you one item from it. You don't have to think about indexes.",
          "Every item has the same chance.",
        ],
        visual: {
          kind: "code",
          code: "import random\nanimals = [\"cat\", \"dog\", \"owl\"]\npick = random.choice(animals)\nprint(pick in animals)",
          notes: ["", "", "One of the three. Which one changes from run to run.", "Whatever it picked, it came from the list."],
          output: "True",
        },
      },
      {
        title: "Surprise that you can repeat",
        text: [
          "If a bug shows up only when a 4 is rolled, how do you test it? `random.seed(1)` fixes the starting point, so you get the same \"random\" numbers on every run.",
          "This works because the numbers come from a calculation that only looks random. Use a seed while testing and take it out when you play.",
        ],
        visual: {
          kind: "code",
          code: "import random\nrandom.seed(1)\na = random.randint(1, 6)\nrandom.seed(1)\nb = random.randint(1, 6)\nprint(a == b)",
          notes: ["", "Set the starting point.", "", "Set the same starting point again.", "", "Same start, same roll."],
          output: "True",
        },
      },
    ],
    myth: {
      wrong: "After five rolls without a 6, a 6 is due.",
      right: "Each roll is new. The die has no memory, and neither does randint.",
    },
    realLife:
      "Shuffled playlists, loot in games and the order of quiz questions all come from functions like this one.",
    recap: [
      "randint includes both ends.",
      "Roll once, store it, then use it.",
      "A seed makes random results repeatable for testing.",
    ],
  },

  "w10-l02": {
    question: "What do you decide before writing a game?",
    whyNow:
      "You can now write every part of a small game. What usually goes wrong is starting to type with no plan. You practised splitting problems in World 9, and here you get a five-part plan that fits almost any game.",
    scenes: [
      {
        title: "Five parts of nearly every game",
        text: [
          "Think of any game you know. Something is set up. You are shown the situation. You make a move. Something changes. The game checks whether it is over.",
          "The middle parts repeat. The setup happens once.",
        ],
        visual: { kind: "flow", steps: ["Set up", "Show", "Read a move", "Update", "Won or lost?"], loopBack: "Not yet: back to Show" },
      },
      {
        title: "Write the rules first",
        text: [
          "The heart of a guessing game is one question: how does this guess compare with the secret? Put it in a function and test it before there is any game around it.",
          "It is far easier to test `check_guess(7, 5)` than to play the whole game again after every change.",
        ],
        visual: {
          kind: "code",
          code: 'def check_guess(secret, guess):\n    if guess == secret:\n        return "Win!"\n    elif guess < secret:\n        return "Too low"\n    return "Too high"\n\nprint(check_guess(7, 5))\nprint(check_guess(7, 7))\nprint(check_guess(7, 9))',
          notes: ["", "", "", "", "", "The only case left, so no question needed.", "", "Test each path...", "...", "...before building the game."],
          output: "Too low\nWin!\nToo high",
        },
      },
      {
        title: "How close was the guess?",
        text: [
          "`abs( )` gives the size of a number without its minus sign. That makes it perfect for **how far apart** two numbers are.",
          "Without it, 7 - 9 gives -2, and you would have to think about which number is bigger.",
        ],
        visual: {
          kind: "code",
          code: "print(7 - 9)\nprint(abs(7 - 9))\nprint(abs(9 - 7))",
          notes: ["Two apart, but with a minus.", "2", "Also 2. The order no longer matters."],
          output: "-2\n2\n2",
        },
      },
      {
        title: "Decide what must be remembered",
        text: [
          "List what the game must keep between turns: the secret, the lives, the score. This is the **state** of the game, and each item becomes a variable created in the setup.",
          "If something in your game \"keeps resetting\", it is probably being created inside the loop.",
        ],
        visual: { kind: "boxes", boxes: [{ name: "secret", value: "7" }, { name: "lives", value: "3" }, { name: "won", value: "False" }] },
        check: {
          q: "Where does lives = 3 belong?",
          options: [
            ["In the setup, before the loop", "Yes. You get three lives once, not three on every turn."],
            ["At the top of the loop", "Then the player gets their lives back every turn and can never lose."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "Planning is a waste of time for a small game.",
      right: "Five minutes with a list saves an hour of moving lines around.",
    },
    realLife:
      "Game studios test their rules with paper and dice long before anyone draws a character.",
    recap: [
      "Set up, show, read, update, check.",
      "Test the rules as a function first.",
      "State is created once, before the loop.",
    ],
  },

  "w10-l03": {
    question: "How does a game know when to stop?",
    whyNow:
      "Your plan has a part that repeats, but there are two ways for it to end: you win, or you run out of lives. The loops you know have only one exit. break gives you a second one.",
    scenes: [
      {
        title: "The game loop",
        text: [
          "You don't know how many turns there will be, so this is a job for `while`. The condition describes when the game is still **alive**: `while lives > 0`.",
          "Inside, `lives -= 1` takes one life away after a wrong guess.",
        ],
        visual: { kind: "flow", steps: ["Any lives left?", "Read a guess", "Wrong: lose a life"], loopBack: "Back to the check" },
      },
      {
        title: "break leaves at once",
        text: [
          "When the player wins, there is no reason to finish the turn. `break` jumps straight out of the loop and carries on below it.",
          "Run it and type 2, then 5. Notice that no life is lost on the winning guess, because `break` skips the rest.",
        ],
        visual: {
          kind: "code",
          code: 'lives = 3\nwhile lives > 0:\n    g = int(input())\n    if g == 5:\n        print("You win!")\n        break\n    lives -= 1\n    print("Lives left:", lives)',
          notes: ["Setup, once.", "Still alive?", "", "", "", "Leave the loop now.", "Only reached after a wrong guess.", ""],
          stdin: ["2", "5"],
          output: "Lives left: 2\nYou win!",
        },
      },
      {
        title: "while True: a loop with one door",
        text: [
          "`while True` never stops by itself, because its question is always True. It is safe only if there is a `break` inside.",
          "Use it when you can't say at the top when to stop.",
        ],
        visual: {
          kind: "code",
          code: "tries = 0\nwhile True:\n    tries += 1\n    if tries == 3:\n        break\nprint(\"Tries:\", tries)",
          notes: ["", "Always True.", "", "The way out.", "", "Reached only through break."],
          output: "Tries: 3",
        },
      },
      {
        title: "Which way did we get out?",
        text: [
          "After the loop, you may need to know **why** it ended. If `lives` is 0, the player lost. If not, they must have left through `break`.",
        ],
        visual: {
          kind: "code",
          code: 'lives = 1\nwhile lives > 0:\n    lives -= 1\nif lives == 0:\n    print("Game over")',
          notes: ["", "", "A wrong guess.", "Outside the loop: ask how it ended.", ""],
          output: "Game over",
        },
        check: {
          q: "What if print(\"Game over\") were inside the loop, after lives -= 1?",
          options: [
            ["It would print after every wrong guess", "Yes. It belongs after the loop, or inside an if."],
            ["Nothing would change", "Inside the loop it runs on every pass that gets that far."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "break ends the whole program.",
      right: "It ends only the loop it is in. The program carries on after it.",
    },
    realLife:
      "You search your bag for your keys and stop when you find them. Nobody checks the remaining pockets. That is break.",
    recap: [
      "while describes when the game is still going.",
      "break leaves the loop immediately.",
      "After the loop, check how it ended.",
    ],
  },

  "w10-l04": {
    question: "How do you find bugs before your players do?",
    whyNow:
      "Until now you were the only user, and you typed sensible things. Your next project will be played by other people. They will type 0, and -5, and nothing at all. Testing properly starts to matter as soon as someone else touches your program.",
    scenes: [
      {
        title: "Normal input proves very little",
        text: [
          "If you test a divider with 10 and 2, it gives 5 and you feel good. But most code works on friendly input. The bugs are at the edges.",
          "An **edge case** is an unusual but possible input: zero, a negative, the largest allowed, an empty list, empty text.",
        ],
        visual: {
          kind: "compare",
          left: { title: "Normal", body: "50\n72" },
          right: { title: "Edge, for a 1 to 100 game", body: "1 and 100\n0 and 101\n-5" },
        },
      },
      {
        title: "Guard at the door",
        text: [
          "Dividing by zero has no answer, so Python stops with a `ZeroDivisionError`. Check for the bad case **first** and return early.",
          "After the guard, the rest of the function can relax. It knows that `b` is safe.",
        ],
        visual: {
          kind: "code",
          code: 'def safe_divide(a, b):\n    if b == 0:\n        return "Cannot divide by zero"\n    return a / b\n\nprint(safe_divide(10, 4))\nprint(safe_divide(10, 0))',
          notes: ["", "The guard.", "Leaves the function here.", "Only reached when b is safe.", "", "", ""],
          output: "2.5\nCannot divide by zero",
        },
        check: {
          q: "average(scores) divides by len(scores). Which test is most likely to break it?",
          options: [
            ["An empty list", "Yes. Its length is 0, so you would divide by zero."],
            ["A list of 100 scores", "A long list is still normal. Nothing special happens."],
          ],
          answer: 0,
        },
      },
      {
        title: "Decide the answer before you run",
        text: [
          "For each test, write down what **should** happen, then run it. If you run first, it is easy to look at a wrong answer and decide that it seems fine.",
          "And after you fix something, run the old tests again. Fixes break other things surprisingly often.",
        ],
      },
    ],
    myth: {
      wrong: "Testing means showing that it works.",
      right: "Testing means trying to break it. A test that finds a bug has succeeded.",
    },
    realLife:
      "Car makers crash cars on purpose. They would rather find the weak point in a laboratory than on the motorway.",
    recap: [
      "Try zero, negatives, limits and empty.",
      "Handle bad cases first and return early.",
      "Write the expected answer before you run the test.",
    ],
  },

  "w10-boss": {
    question: "Can you build a whole game from a blank page?",
    whyNow:
      "This is the halfway point between learning Python and using it. The game needs chance, a loop with two exits, decisions and edge cases, and nobody will tell you which to use where. In the next world an AI will write code for you, and you can only judge its work if you can do it yourself.",
    scenes: [
      {
        title: "Grow it, don't build it all at once",
        text: [
          "Write a version that reads one guess and says found or not. Run it. Add higher and lower. Run it. Then add the loop.",
          "At every stage you have a working program. If something breaks, the last thing you added did it.",
        ],
        visual: { kind: "flow", steps: ["One guess", "Add higher and lower", "Add three turns", "Add the ending"] },
      },
      {
        title: "Good feedback makes a good game",
        text: [
          "\"Wrong\" tells the player nothing. \"Higher\" lets them think. From 1 to 100, always guessing the middle finds the number in 7 guesses at most, because each answer removes half of what is left.",
          "Fix the secret while you build, so you know what the right reply should be.",
        ],
        visual: { kind: "bars", caption: "Numbers still possible after each guess, starting from 100", rows: [["Start", 100], ["1 guess", 50], ["2 guesses", 25], ["3 guesses", 12], ["4 guesses", 6], ["5 guesses", 3], ["6 guesses", 1]] },
      },
      {
        title: "Remember how it ended",
        text: [
          "With a `for` loop of three turns, both endings leave you in the same place: below the loop. A variable `won` records what happened.",
          "A variable that holds only `True` or `False` to remember an event is often called a **flag**.",
        ],
        visual: {
          kind: "code",
          code: 'won = False\nfor turn in range(3):\n    g = int(input())\n    if g == 7:\n        won = True\n        break\nif not won:\n    print("Game Over!")',
          notes: ["Not yet.", "Three turns at most.", "", "", "Raise the flag.", "", "not turns False into True.", ""],
          stdin: ["1", "2", "3"],
          output: "Game Over!",
        },
        check: {
          q: "The player finds it on the third and last turn. Does Game Over! print?",
          options: [
            ["No, because won is True", "Right. The flag remembers, even on the last turn."],
            ["Yes, because the turns ran out", "The flag was raised before the loop ended, so not won is False."],
          ],
          answer: 0,
        },
      },
    ],
    myth: {
      wrong: "Real programmers can write a game straight through without running it.",
      right: "They run it every few minutes. That is how it ends up working.",
    },
    realLife:
      "Finding a word in a paper dictionary uses the same trick. Open the middle, decide which half, and repeat.",
    recap: [
      "Keep a working version at every stage.",
      "Feedback should help the player think.",
      "A True/False flag remembers what happened.",
    ],
  },
};
