# PyloPlay Improvement Plan

**From basic to advanced for Grade 6+, using PRIMM and guided vibe coding**

- Site reviewed: https://pyloplay.vercel.app/ on 23 December 2026
- For: Dr. Ali Imran and the PyloPlay development team

---

## 1. Summary

PyloPlay already has a good base: a clear map, a likeable character, real Python running in the browser, a block playground and no ads. **Keep the platform. Change how each lesson teaches, then extend the course.**

The five changes that matter most:

1. **Put Predict first.** In the block lessons, the child solves the puzzle and is then asked to "predict". PRIMM needs the opposite order.
2. **Add the missing stages.** Investigate is absent and Make barely exists.
3. **Fix the answer checker.** The World 2 boss gives 3 stars for one `print` line with no loop and no drawing.
4. **Teach loops with a loop.** The two World 2 robot games have no Repeat block.
5. **Bring in vibe coding from World 1** through a robot helper that sometimes makes mistakes, with a full AI world later.

| | Now | Target |
|---|---|---|
| Playable worlds | 3 (Worlds 1, 2, 4) | 13 |
| Lessons | 10 | 66 |
| Game types | Robot grid, plus a code editor | 14 (section 6) |
| Vibe coding | None | In every world |
| Build time | – | 24 weeks (28 Dec 2026 to 11 Jun 2027) |
| Child's learning time | – | About 22 weeks at 3 lessons a week |

---

## 2. What was reviewed

**Tested:** home, map, dashboard, privacy page, playground (opened, not run), the full World 1 path, both World 2 robot games, the World 2 boss coding task, and the World 4 Lesson 1 screens. A few pages were also viewed at phone width.

**Not tested:** creating an account, progress sync between devices, World 4 Lesson 2 and boss exercises, and behaviour with real children.

### 2.1 Keep these

- Pip the snow leopard, the world map and the visual style
- Python in the browser, with the wrong line highlighted and Pip's plain-English error message
- The turtle drawing canvas
- "Blocks + Live Python" in the playground
- Local examples: Salam, Multan tiles, the Eid card
- No ads, public profiles, chat or leaderboards
- Trying lessons without an account
- Explanations on wrong Predict answers

### 2.2 Problems found

**P0 = fix now, P1 = fix with the new lesson engine, P2 = polish**

| ID | Problem seen | Why it matters | Priority |
|---|---|---|---|
| B1 | World 2 boss: replacing all the code with `print("Garden ready!")` passes. The canvas is empty, yet Pip says "You used a real Python loop". | Rewards a wrong answer | P0 |
| B2 | World 2 Lessons 1 and 2 teach loops, but the game only has Forward, Left and Right | The main idea is never practised | P0 |
| B3 | Map says World 2 needs "≥ 4 ★ in World 1". It stayed locked at 5 and 7 stars and opened only after the boss. | Child thinks the site is broken | P0 |
| B4 | Debug lesson says "see where it bumps", but the robot never bumps. It walks to an empty square and stops. | Instruction does not match the game | P0 |
| B5 | Removing a wrong step and adding the right one puts it **at the end**, not in the gap | Breaks the "fix one step" lesson | P0 |
| B6 | "Preview Dialog" button is visible on the home page | Looks like a leftover test button | P0 |
| B7 | On the World 1 panel, "Open Lesson" beside "Boss" opens Lesson 1 | Wrong link | P0 |
| B8 | "Create Free Account" opens "Welcome Back! Sign In" | Loses new users | P0 |
| B9 | Code shows raw backticks, e.g. `` `print()` `` | A child may type the backticks | P0 |
| B10 | World 2 boss text says "Step 4", but the code is in stage 3. The title says "in Playground", but the task is in the lesson. | Confusing | P0 |
| B11 | Two stars are given for the game alone, before any prediction or quiz answer | Stars do not measure understanding | P1 |
| B12 | All stages can be skipped by clicking the tabs | Predict can be ignored | P1 |
| B13 | Hint gives the full answer: "add 2 more!" | No thinking needed | P1 |
| B14 | Lesson 2's instructions list the exact solution. Its puzzle is also the same as the home page puzzle. | Becomes copying | P1 |
| B15 | "How Computers Think" text was identical in every lesson opened | Children learn to skip text | P1 |
| B16 | Quiz has joke answers ("A charger cable"). A wrong choice showed no written explanation. | Easy to guess, little learning | P1 |
| B17 | World 4 opens after World 2, while World 3 (conditions) is unbuilt. World 4 is also listed above World 3. | Gap in the course | P1 |
| B18 | World 2 boss uses `import turtle` and `for`, but World 4 is called "Your First Real Python" | Wrong order | P1 |
| B19 | Map shows the internal label "Phase 6". The home page lists Worlds 1–3, 4–10 and 12–13, with no World 11. | Looks unfinished | P2 |
| B20 | Map and dashboard first show 0 stars, then the real number. Locked lessons flash open, then lock. | Child may think progress is lost | P2 |
| B21 | "Lessons" in the menu always opens Lesson 1 | Should open the next lesson | P2 |
| B22 | At phone width, the Sign In button was missing from the header | Hard to sign in on a phone | P2 |
| B23 | Privacy page collects a child's email, but has no parental consent, contact or deletion information | Trust and legal risk | P1 |

---

## 3. The new PRIMM lesson

### 3.1 Current stages compared with PRIMM

| PRIMM stage | Block lessons now | Python lessons now | Change |
|---|---|---|---|
| **Predict** | After the game | Before coding, but a multiple-choice fact question | Always first, about a real program |
| **Run** | Runs the child's own answer | Runs starter code | Run the *predicted* program and compare |
| **Investigate** | Missing | Missing | Add |
| **Modify** | Only in the debug lesson | Small text change | Add in every lesson |
| **Make** | World 1 boss only | Very small | Short in each lesson, larger in the boss |

### 3.2 New lesson structure (15–20 minutes)

| Stage | Time | What the child does | Rule for the team |
|---|---|---|---|
| **0. Hook** | 1 min | Pip gives a problem | 60 words maximum. One new idea. |
| **1. Predict** | 2 min | Reads a working program; taps the square, draws the path or types the output | Prediction is saved before Run unlocks. A wrong prediction never costs stars. |
| **2. Run** | 1 min | Watches it run beside the prediction | Show "You predicted" and "What happened" |
| **3. Investigate** | 4 min | Steps through line by line, answers 2–3 "why" questions | Highlight the current line and show variable values |
| **4. Modify** | 4 min | Makes 2 changes, easy then harder | Start from the same program |
| **5. Make** | 5 min | Builds something small using the same idea | Give a goal, not the steps |
| **6. Bot Check** | 2 min | Checks code from the robot helper: correct or buggy? | Scripted. No live AI needed. |

"Story & Theory" becomes the Hook. The remaining theory moves into Investigate, where the child has something to connect it to. "Quick Quiz" is replaced by Investigate questions, plus two review questions from older lessons.

### 3.3 New star rules

| Star | Earned by |
|---|---|
| ★ | Prediction made, program run and Investigate completed |
| ★★ | Both Modify tasks completed |
| ★★★ | Make completed **and** the child explains one line of the code |

- **Hints in three levels:** a question, then where to look, then a partial example. If the full answer is shown, the child gets a similar new puzzle to earn the star.
- **World unlock:** finish the boss. Show only that rule on the map.

### 3.4 Example lesson: World 2, Lesson 2, "The Repeat Block"

| Stage | Content |
|---|---|
| Hook | "Pip must water 4 plants in a row. Writing the same step 4 times is boring!" |
| Predict | Program shown: `Repeat 3: Forward`. Tap the square where the robot will stop. |
| Run | Robot moves. The predicted square stays marked. |
| Investigate | "How many times did Forward run?" "What if 3 becomes 0?" "Which block is inside the loop?" |
| Modify | (a) Reach a flag 5 squares away. (b) Move a Turn block from inside to outside the loop and see what changes. |
| Make | Water every plant around a square garden with **5 blocks or fewer** |
| Bot Check | Asked for a square, the bot repeats 3 times instead of 4. Find the mistake. |

---

## 4. The new course: 13 worlds, 66 lessons

World names 1–5 and the data and AI topics come from the current site. **Worlds 6–11 are proposed here** and can be renamed.

| World | Main ideas | Lessons | Boss project | Child's weeks* |
|---|---|---|---|---|
| **1. Robot Village** (blocks) | Sequence, turning, debugging | 4 | Guide Robo-Pip home on a larger map | 1–2 |
| **2. Loop Jungle** (blocks) | Patterns, Repeat, inside and outside a loop | 5 | Garden path in the fewest blocks | 2–3 |
| **3. Choice Castle** (blocks) | True/false, if/else, simple variables | 4 | Castle guard that decides who enters | 4–5 |
| **4. Bridge to Python** | Blocks beside Python, `print`, quotes, errors | 4 | Eid greeting card | 5–6 |
| **5. Variable Valley** | Variables, numbers, text, `input()`, conversion | 5 | Mango shop bill calculator | 6–8 |
| **6. Decision Desert** | `if`, `elif`, `else`, comparing, `and`/`or` | 5 | Quiz game with a score | 8–9 |
| **7. Loop Lagoon** | `for`, `range`, `while`, running totals | 6 | Cricket over scorer | 10–11 |
| **8. List Lake** | Lists, indexes, looping over a list | 5 | Class library or shopping list | 12–13 |
| **9. Function Forge** | Functions, inputs, `return`, breaking down problems | 6 | Tile pattern designer in turtle | 13–15 |
| **10. Game Galaxy** | Random numbers, planning, testing | 5 | Number guessing or text adventure game | 15–17 |
| **11. AI Co-Pilot Bay** | Specifying, prompting, reading, testing and fixing AI code | 7 | App built with the AI helper | 17–19 |
| **12. Data Desert** | Tables, average, charts, misleading data | 5 | Investigate a small class survey | 19–21 |
| **13. Thinking Machines** | Learning from examples, errors, fairness, privacy | 5 | Final capstone and family demo | 21–22 |

\*At 3 lessons a week. At 2 a week, the course takes 33 weeks, about one school year.

### Changes to existing worlds

- **World 1:** keep the 4 lessons and rebuild them in PRIMM order. Use a 6×6 board for the boss.
- **World 2:** grow from 3 to 5 lessons: Spot the Pattern, the Repeat Block, Inside or Outside, Fix the Loop, Boss. Move the Python turtle task to World 7.
- **World 3:** build it **before** any new Python world.
- **World 4:** grow from 3 to 4 lessons. Add "Same Program, Two Languages", with blocks and Python side by side.

### Older or experienced children

Add a 5-minute **"Find my starting point"** check. A Grade 7–8 child who already knows Scratch can start at World 4.

### Grade label

The site says Grades 4–7. For your Grade 6+ goal, use **"Grades 6–8 • beginners welcome"** on the home page and update the grade choices in the account form to match.

---

## 5. The vibe coding path

**Main rule for children: "You can't keep code you can't explain."**

Vibe coding is not a separate subject at the end. It grows with reading skill:

| Level | Worlds | New skill | Example activity |
|---|---|---|---|
| **1. Clear instructions** | 1–3 | Say exactly what you want | Compare "go there" with "3 steps forward, turn left" |
| **2. Bug spotter** | 4–6 | Check the bot's code | Bot forgets a quote mark. Find it. |
| **3. Tester** | 7–8 | Test with different inputs | Bot's total works for one list, but fails on an empty one |
| **4. Planner** | 9–10 | Break a big idea into small parts | Turn "make a game" into 5 small jobs |
| **5. Co-pilot** | 11 | Ask, read, test, fix, explain | Build a small app with the AI helper |
| **6. Responsible user** | 12–13 | Judge fairness, privacy and mistakes | When should we *not* trust the machine? |

### World 11 lesson by lesson

1. **What is an AI helper?** It predicts likely code and can be wrong with confidence.
2. **The recipe for a good request:** goal, input, output, rules, example.
3. **Read before you run:** predict what the AI's code does.
4. **Catch the mistake:** test normal, edge and strange inputs.
5. **Small steps:** ask for one part at a time, not the whole app.
6. **Fix or ask again?** Decide when to edit the code yourself.
7. **Boss:** plan, build, test and explain a small app.

### Example "Catch the Bot" task

The child asks: *"Print the even numbers from 2 to 10."* The bot writes:

```python
for n in range(2, 10, 2):
    print(n)
```

This prints 2, 4, 6, 8. **The 10 is missing.** The child must predict the output, notice the problem, fix it with `range(2, 11, 2)`, and explain why.

### Scripted AI first, live AI later

- **Worlds 1–10:** pre-written bot replies. They are free, safe, work the same every time, and let you plan each mistake.
- **World 11, first release:** also scripted, with several replies matched to common requests.
- **Live AI, only after the second pilot:** send requests through your own server, limit requests per child, block personal details, keep it to coding tasks, and require a parent's permission. Check the AI provider's age rules first.
- **Update the privacy page before live AI.** It currently promises that children's code is never saved on your servers. Sending code to an AI company needs its own clear explanation.

---

## 6. New games to design

Build these as **reusable engines**. One engine with new content can serve many lessons.

| # | Game | PRIMM stage | How it works | Worlds | Build order |
|---|---|---|---|---|---|
| G1 | **Crystal Ball** | Predict | Tap where the robot stops, draw the turtle's path or type the output. Then compare. | All | 1 |
| G2 | **Step-Through Theatre** | Run, Investigate | Play code one line at a time. Variable boxes change on screen. | All | 1 |
| G3 | **Bug Bazaar** | Investigate, Modify | A shop sells broken programs. Find and repair the faulty line. | 1–11 | 1 |
| G4 | **Catch the Bot** | Bot Check | Judge the helper's code: keep, fix or reject, with a reason | All | 1 |
| G5 | **Loop Packer** | Modify | Shrink a long program into the fewest blocks | 2, 7 | 1 |
| G6 | **Code Jigsaw** | Modify, Make | Put mixed-up lines in order. Later levels include extra wrong lines. | 3–10 | 2 |
| G7 | **Castle Guard** | All | Set rules for who may enter. Visitors test the rules. | 3, 6 | 2 |
| G8 | **Variable Vault** | Investigate | Track what each labelled box holds as the code runs | 3, 5 | 2 |
| G9 | **Mango Shop** | Modify, Make | Serve customers by calculating bills, change and discounts | 5, 6 | 2 |
| G10 | **Cricket Scorer** | Make | Use loops and totals to score an over | 7, 8 | 3 |
| G11 | **Function Factory** | All | Machines take inputs and return outputs. Connect them to fill orders. | 9 | 3 |
| G12 | **Truck Art Studio** | Make | Create truck art and tile patterns with loops and functions | 7, 9 | 3 |
| G13 | **Prompt Pilot** | Make | Write a clear request. A vague one produces a funny wrong result. | 9–11 | 4 |
| G14 | **Train Pip's Eyes** | All | Sort examples to train a simple classifier, then see it fail on unfair data | 13 | 4 |

### Making it enjoyable alone

- Give each world a short mystery that moves forward after every lesson.
- Let stars unlock things: robot parts, truck art, village buildings.
- Add a **My Creations** shelf for the child's own projects.
- Add optional read-aloud for story and instructions, in English and Urdu.
- Keep sessions to 15–20 minutes and end with a natural stopping point.
- Keep streaks gentle: "3 days this week" instead of losing everything after one missed day.

---

## 7. What to add, change and remove

### Add

- [ ] Predict, Investigate, Modify, Make and Bot Check stages
- [ ] Repeat block and If block in the robot game
- [ ] Insert, replace and drag-to-reorder for program steps
- [ ] Step-by-step run with the current line highlighted
- [ ] World 3 and Worlds 5–13
- [ ] The 14 game engines
- [ ] Starting-point check
- [ ] Parent view: skills learned, time spent, one question to ask the child
- [ ] Teacher view (later): class progress and common mistakes
- [ ] Two review questions from older lessons in each new lesson
- [ ] "Forgot password", if it does not already exist (none was visible on the sign-in page)

### Change

- [ ] Predict comes first
- [ ] Star and unlock rules (section 3.3)
- [ ] Checker tests the method, not only the printed text (section 8)
- [ ] Hints become three levels
- [ ] Wrong quiz answers show an explanation
- [ ] "Create Free Account" opens the create form
- [ ] "Lessons" opens the child's next lesson
- [ ] Use a parent's email instead of the child's
- [ ] World 3 appears before World 4

### Remove

- [ ] "Preview Dialog" button
- [ ] The repeated "How Computers Think" box
- [ ] Joke quiz answers
- [ ] "Phase 6" labels (use "Coming soon")
- [ ] Raw backticks
- [ ] Instructions that list the full solution
- [ ] The Python turtle task from World 2 (move to World 7)
- [ ] The separate Quick Quiz stage, once Investigate is ready
- [ ] The duplicate puzzle in World 1 Lesson 2

---

## 8. Fixing the answer checker

The checker should ask three questions, not one:

1. **Did it use the right idea?** (for example, a loop)
2. **Did it produce the right result?** (output *and* drawing)
3. **Does it work with other inputs?** (from World 5 onward)

Example for the garden task:

```python
import ast

def uses_loop(code):
    tree = ast.parse(code)
    return any(isinstance(n, (ast.For, ast.While)) for n in ast.walk(tree))

def drew_square(lines, side=70):
    return len(lines) == 4 and all(abs(length - side) < 1 for length in lines)

def passes_boss(code, output, lines):
    return uses_loop(code) and drew_square(lines) and "Garden ready!" in output
```

Tested with the one-line `print` answer, this correctly **fails**; the proper loop answer **passes**. `lines` is the list of line lengths drawn by the turtle. A complete version should also check the angles and handle syntax errors.

Feedback should name what is missing: *"Your message is right! But I don't see the garden yet. Which lines draw it?"*

### Suggested lesson data format

Keep content separate from code, so a content writer can add lessons without a developer:

```json
{
  "id": "w02-l02",
  "title": "The Repeat Block",
  "concept": "loop",
  "hook": "Pip must water 4 plants in a row...",
  "predict": { "engine": "crystal-ball", "program": ["repeat 3", "forward"], "answer": "square-4" },
  "investigate": [{ "question": "How many times did Forward run?", "answer": 3, "why": "The loop repeats 3 times." }],
  "modify": [{ "goal": "Reach the flag 5 squares away", "mustUse": ["repeat"] }],
  "make": { "goal": "Water every plant", "mustUse": ["repeat"], "maxBlocks": 5 },
  "botCheck": { "request": "Walk in a square", "bug": "Repeats 3 times, not 4" }
}
```

---

## 9. Development timeline

**Assumption:** 2 developers, 1 content writer and 1 part-time tester. Ramadan and Eid dates are expected dates and depend on moon sighting.

| Phase | Weeks | Dates | Work | Finished when |
|---|---|---|---|---|
| **0. Repair** | 1–2 | 28 Dec – 8 Jan | All P0 problems (B1–B10). Loop block added. | Every P0 item retested on phone and laptop |
| **1. PRIMM engine** | 3–6 | 11 Jan – 5 Feb | New lesson structure, stars, hints, checker. Games G1–G5. Rebuild Worlds 1, 2 and 4 (13 lessons). Fix B11–B16 and B18. | **Pilot A:** 5 children play alone while you watch |
| **2. Fill the gap** | 7–10 | 8 Feb – 5 Mar | World 3 and World 5 (9 lessons). Games G6–G9. Fix B17 and B19–B23 (map, menu, phone sign-in, privacy). *Ramadan: lighter workload.* | A child can go from World 1 to World 5 without a gap. Eid card live before Eid. |
| **Buffer** | 11 | 8 – 12 Mar | Eid-ul-Fitr | – |
| **3. Real Python** | 12–15 | 15 Mar – 9 Apr | Worlds 6, 7 and 8 (16 lessons). Games G10 and G12. Parent view. | **Pilot B:** 20–30 children for 2 weeks |
| **4. Vibe coding** | 16–19 | 12 Apr – 7 May | Worlds 9, 10 and 11 (18 lessons). Games G11 and G13. Scripted AI helper. | Children can find and explain a bot's mistake |
| **5. Data and AI** | 20, 22–23 | 10 – 14 May, 24 May – 4 Jun | Worlds 12 and 13 (10 lessons). Game G14. Capstone. | All 66 lessons playable |
| **Buffer** | 21 | 17 – 21 May | Eid-ul-Adha | – |
| **6. Launch** | 24 | 7 – 11 Jun | Final testing, speed, accessibility, launch | No open P0 or P1 problems |

### If the team is smaller

This schedule needs about 4 finished lessons a week, which is demanding. **Cut scope, not quality:**

- **Release 1 (must have):** Phases 0–2. Worlds 1–5 with Bot Check in every lesson.
- **Release 2:** Worlds 6–9.
- **Release 3:** Worlds 10–13.

A strong Worlds 1–5 is more useful than 13 thin worlds.

### First two weeks

| Day | Task |
|---|---|
| 28–29 Dec | B6, B7, B8, B9, B10: links, labels and text |
| 30–31 Dec | B3: unlock rule and message. B4: redesign the debug puzzle so the robot really hits a rock. |
| 1–5 Jan | B5: insert and replace steps in place |
| 5–7 Jan | B2: Repeat block. B1: checker tests loop and drawing. |
| 8 Jan | Retest everything as a new user, on phone and laptop |

---

## 10. How to know it works

Watch the child, not only the numbers. During pilots, stay silent and note where they stop, guess or smile.

| Question | Measure | Suggested target |
|---|---|---|
| Do they enjoy it alone? | Starts another lesson without being asked | 60% or more |
| Do they finish? | Lesson 1 to World 1 boss | 70% or more |
| Can they read code? | Correct predictions on *new* programs | Rises across worlds |
| Do they understand it? | Can explain a line they used | 80% or more |
| Can they check AI? | Finds the bot's bug and says why | 70% or more by World 11 |
| Is it too hard? | Uses level 3 hints | Under 25% of tasks |

These targets are starting points. Adjust them after Pilot A.

**Check every lesson before release:**

- [ ] One new idea only, hook of 60 words or fewer
- [ ] Prediction is about a program the child has not seen run
- [ ] The answer does not appear in the instructions
- [ ] A shortcut answer fails the checker
- [ ] Every wrong answer explains why
- [ ] Works on a phone, by keyboard and on a slow connection
- [ ] A child of the right age has tried it

---

## 11. Child safety and privacy

- Use a parent's email and get the parent's consent. Let children sign up with a nickname.
- Add a contact address, how long data is kept, and how to delete an account.
- Never show AI replies from a live model without filtering.
- Teach children never to type their full name, school, address or phone number into an AI tool.
- Get legal advice on children's data rules before a public launch, especially if you accept users outside Pakistan.

---

## 12. Decisions needed from you

1. **Grade range:** approve "Grades 6–8 • beginners welcome"?
2. **Release scope:** all 13 worlds in June, or Worlds 1–5 first?
3. **Team size:** does the assumption in section 9 match your team?
4. **Language:** English only, or Urdu read-aloud from Release 1?
5. **Live AI:** wait until after Pilot B? (Recommended)

---

## 13. Research behind this plan

- **PRIMM** starts beginners with reading working code instead of writing from a blank page. [Raspberry Pi Foundation: PRIMM](https://www.raspberrypi.org/blog/primm-talk-in-programming-lessons-research-seminar/)
- **Limits of PRIMM:** one study found pupils struggled at the Make stage on more complex problems, so this plan teaches problem breakdown from World 9. [PRIDAM study](https://core.ac.uk/download/386104044.pdf)
- **Code puzzles:** a study of 199 Grade 6 students suggests ordering puzzles can improve learning efficiency without hurting performance. This supports Code Jigsaw. [Parsons problems study](https://par.nsf.gov/servlets/purl/10644057)
- **AI code generators:** in a study of 69 beginners aged 10–17, those using AI finished more tasks. A week later, they made more errors when writing code with no starter. This supports "read and explain first". [Raspberry Pi Foundation summary](https://www.raspberrypi.org/blog/using-an-ai-code-generator-with-school-age-beginner-programmers/)
- **Why children still need coding:** [Raspberry Pi Foundation position paper](https://static.raspberrypi.org/files/about/Why-kids-still-need-to-learn-to-code-in-the-age-of-AI-2025-Raspberry-Pi-Foundation-position-paper.pdf)

The lesson counts, times, targets and development schedule are planning estimates, not research findings.
