# Pylo (working name): build brief and phases
 
A Python adventure website for children in grades 4–7 (about ages 9–13), first audience in Pakistan. Blocks first, then Python, then a gentle introduction to AI and machine learning.
 
## How to work (agent rules)
 
- Do one phase at a time. At the end of each, report what was built, how it was tested and what is unfinished. Then **stop and wait for owner approval**.
- A phase is done only when every item under "Passes when" is true.
- Priority: child safety and privacy, correct content, real learning, fun, features.
- Check official documentation before using any library. Pin versions. Never invent an API, fact or source.
- Write original lessons, art and characters. Record outside assets and licences in `CREDITS.md`.
- Keep `DECISIONS.md` and `PROGRESS.md` up to date.
 
## Product rules (apply to every phase)
 
**Accounts.** A parent or teacher owns the account and gives consent. Children have only a nickname, avatar, picture PIN, grade and progress. No ads, trackers, public profiles, child chat or open leaderboards.
 
**Stack.** Next.js with TypeScript, Tailwind CSS, Vercel, Supabase Auth and Postgres, custom SMTP, Blockly, Pyodide in a Web Worker, CodeMirror 6, Vitest, Playwright, axe. Vercel's Hobby plan is non-commercial only; use Pro if the site earns money.
 
**Lesson pattern.** Story, puzzle, predict, run, investigate, modify, make, three recall questions. One new idea per lesson, 10–20 minutes.
 
**Rewards.** 1 star for passing, 2 for meeting the concept goal, 3 for the stretch goal. Core lessons unlock by passing. Stars and streaks unlock extras only. Streaks have rest days and freezes. No paid rewards or loot boxes. Unlocks are enforced on the server.
 
**Companion.** Original mascot with rule-based, pre-written hints. No language model in version 1.
 
**Design.** Storybook game feel, world map home, chunky outlines, big buttons, Baloo 2 and Nunito fonts, designed light and dark modes, WCAG 2.2 AA, one clear next action per screen.
 
## Curriculum
 
| World | Theme | Concepts | Boss project |
| --- | --- | --- | --- |
| 1 | Robot Village | instructions, sequence, debugging (blocks) | Guide a robot home |
| 2 | Loop Jungle | repeat, patterns, events (blocks) | Draw a garden |
| 3 | Choice Castle | conditions, true/false, variables (blocks) | Locked maze |
| 4 | Bridge to Python | blocks beside Python, `print`, indentation | Greeting card |
| 5 | Variable Valley | data types, `input`, conversion, operators | Snack shop bill |
| 6 | Decision Desert | `if`/`elif`/`else`, `and`/`or`/`not` | Choice story |
| 7 | Loop Ocean | `for`, `range`, `while`, `break`, nesting | Number guessing |
| 8 | Collection Caves | strings, lists, tuples, dictionaries, sets | Pet inventory |
| 9 | Function Factory | parameters, return, scope, modules | Quiz game |
| 10 | Bug Detective Academy | tracebacks, testing, `try`/`except` | Repair a game |
| 11 | Object Zoo (optional) | classes, objects, methods | Virtual pet |
| 12 | Data Island | small datasets, averages, charts | Class survey |
| 13 | Thinking Machines | rules vs. learning, train/test data, nearest neighbour, bias, privacy | Fruit sorter |
 
Each world has 3–6 lessons per module, a practice arena, a boss project and a certificate. Debugging appears in every world.
 
Sources for accuracy and scope: docs.python.org/3/tutorial, csteachers.org/pk12standards, ai4k12.org (both non-commercial licences: plan with them, do not copy), csunplugged.org.
 
---
 
## Phase 0: Plan
 
**Goal:** agree what is being built.
 
**Tasks**
1. Ask the owner: free or paid; English only or Urdu too; home, school or both; offline need; final name; budget.
2. Write user journeys for parent, child and admin.
3. Draw the architecture and data model: `parents`, `child_profiles`, `consents`, `worlds`, `modules`, `lessons`, `exercises`, `attempts`, `progress`, `streaks`, `rewards`, `content_versions`, `audit_log`.
4. Write a threat model and the content file format.
5. Sketch wireframes for phone and desktop.
 
**Deliverables:** `PLAN.md`, wireframes, open questions.
 
**Passes when:** the owner has answered the questions and approved the plan.
 
## Phase 1: Design system
 
**Goal:** fix the look before building features.
 
**Tasks**
1. Define colour, type, spacing and motion tokens for both themes.
2. Design the mascot with at least four expressions.
3. Build buttons, cards, dialogs, tabs and progress stars.
4. Build four screens with sample data: world map, lesson, playground, parent dashboard.
 
**Passes when:** both themes look deliberate; screenshots at 360×800, 768×1024, 1366×768 and 1920×1080 show no overlap or sideways scrolling; accessibility checks pass; touch targets are at least 44 px.
 
## Phase 2: Blocks and playground prototype
 
**Goal:** prove the hardest technology early.
 
**Tasks**
1. Run Pyodide in a Web Worker with Run, Stop, time limit and output limit.
2. Support `input()` and turtle-style drawing.
3. Show syntax errors by line and friendly explanations above the real error. Never change code silently.
4. Build a Blockly workspace with a live Python view.
5. Write a test runner for visible and hidden exercise tests.
 
**Passes when:** an infinite loop stops without freezing the page; `input()`, drawing and blocks work on a low-cost Android phone; loading is acceptable on a slow connection; no child code runs on the server.
 
## Phase 3: Accounts and security
 
**Goal:** safe sign-up and private data.
 
**Tasks**
1. Parent sign-up with 6-digit email OTP through Supabase Auth, using custom SMTP with SPF, DKIM and DMARC.
2. OTP expiry of 10 minutes or less, 60-second resend cooldown, rate limits and CAPTCHA.
3. Verifiable parental consent, then child profile creation.
4. Hashed picture PINs with lockout.
5. Row Level Security on every table, security headers, server-side validation.
6. Admin multi-factor login, data export and deletion, privacy notice.
 
**Passes when:** automated tests show one family cannot read or change another's data; OTP abuse limits work; no secret reaches the browser; deletion removes the child's data.
 
## Phase 4: Vertical slice
 
**Goal:** one complete experience: World 1 and World 4's first Python module.
 
**Tasks**
1. Write the lessons, puzzles (block maze, code jigsaw, spot the bug, predict output) and boss project.
2. Give every exercise starter code, tests, a reference solution, common wrong solutions and three hints.
3. Add stars, server-side unlocks, streaks and companion feedback.
4. Add content checks to deployment.
5. Deploy a private preview and test with 5 or more children, with parental permission.
 
**Passes when:** all content checks pass, a person has reviewed every lesson, and notes record where children got stuck.
 
## Phase 5: Improve from testing
 
**Goal:** fix real problems before writing more.
 
**Tasks**
1. Rank the problems observed.
2. Fix confusing text, controls, difficulty jumps and hints.
3. Retest, and check after a week what children remember.
 
**Passes when:** most lessons are finished without adult rescue, children can explain or reuse the ideas, and the owner approves the lesson pattern.
 
## Phase 6: Core course (Worlds 2–9)
 
**Goal:** complete the path from blocks to functions.
 
**Tasks, one world at a time**
1. Outline lessons and get approval.
2. Write lessons, puzzles, tests and hints (finish World 4 here).
3. Run content checks and human review.
4. Publish before starting the next world.
 
**Passes when:** every code example runs on the shipped Python version with matching output; reference solutions pass and wrong ones fail; no exercise uses an untaught concept; the unlock path has no dead ends.
 
## Phase 7: Advanced worlds and adult tools
 
**Goal:** finish the journey.
 
**Tasks**
1. Build Worlds 10–13 using the Phase 6 steps.
2. Add the parent dashboard: progress, strengths, struggles.
3. Add the admin editor with preview and version history.
4. Add the placement quiz, creative studio and "Report a mistake" button.
 
**Passes when:** the Phase 6 checks pass and a non-programmer parent understands the dashboard.
 
## Phase 8: Launch
 
**Goal:** release safely.
 
**Tasks**
1. Security review and legal check of children's data rules in countries served.
2. Test backup and restore.
3. Add monitoring with no personal data in logs.
4. Load test sign-up and lessons; raise email limits as needed.
5. Full device, theme and accessibility pass.
6. Invite a small group first, then open to everyone.
 
**Passes when:** no serious security or content bugs remain, restore has been tested, and the owner approves.
 
## After launch (only with owner approval)
 
Optional AI hints (off by default, parent opt-in, no personal data, no free chat, moderated, provider terms checked), Urdu support, teacher classrooms and an advanced machine learning track.
 
---
 
# Detailed specifications
 
Where this part is more specific than the text above, follow this part.
 
## A. Rules against guessing
 
1. Before using a library feature, read its official documentation for the installed version. Record the link and version in `DECISIONS.md`.
2. Never rely on memory for package names, function signatures, config keys, prices or limits. Verify a package exists and is maintained before installing it.
3. Label statements in reports as **Verified** (ran it or read the official page), **Assumed**, or **Unknown**.
4. Never say something works unless you ran it. Show the command and its result.
5. If you cannot open a source or run a test, say so. Do not fill the gap.
6. Never weaken, skip or delete a test to make it pass. Explain the failure.
7. If requirements conflict or are missing, ask. Do not invent a feature.
8. Keep changes small: one feature, test it, commit, continue.
9. At the start of each session, read this file, `DECISIONS.md` and `PROGRESS.md`.
 
Official references: nextjs.org/docs, supabase.com/docs, pyodide.org/en/stable, developers.google.com/blockly, codemirror.net/docs, vercel.com/docs, playwright.dev, docs.python.org (match Pyodide's Python version).
 
## B. Not in version 1
 
Payments, native mobile apps, chat, forums, leaderboards, social login, SMS OTP, language-model companion, server-side code execution, user-uploaded images.
 
## C. Screens
 
| Route | Who | Must contain |
| --- | --- | --- |
| `/` | visitor | what the site is, try-a-puzzle demo, parent sign-up |
| `/signup`, `/verify` | parent | email, CAPTCHA, 6-digit code, resend countdown |
| `/profiles` | parent session | child avatars, add child, picture PIN |
| `/map` | child | worlds, locked/open/done, stars, streak |
| `/lesson/[id]` | child | story, task, workspace, result, companion |
| `/studio` | child | free coding, saved privately |
| `/parent` | parent, re-authenticated | progress, export, delete |
| `/admin` | admin with MFA | edit, preview, publish |
 
Every screen needs loading, empty, error and offline states, written in child-friendly words on child screens.
 
## D. Data model (minimum)
 
- `parents(id = auth user id, created_at)`
- `child_profiles(id, parent_id, nickname, avatar, grade 4..7, pin_hash, timezone)`
- `consents(id, parent_id, child_id, notice_version, method, given_at, withdrawn_at)`
- `attempts(id, child_id, exercise_id, content_version, code, passed, hints_used, created_at)`
- `progress(child_id, exercise_id, stars 0..3, completed_at)`, unique per child and exercise
- `streaks(child_id, current, longest, last_active_date, freezes)`
- `rewards(child_id, reward_id, earned_at)`, unique pair
 
Curriculum lives in repository files. RLS lets a parent read only rows belonging to their own children. The browser cannot insert or update stars, streaks or rewards; server code does so after checking ownership and prerequisites. Deleting a child cascades to all their rows. Set a retention period for saved code.
 
## E. Auth details
 
- Send with `supabase.auth.signInWithOtp({ email })`; verify with `supabase.auth.verifyOtp({ email, token, type: 'email' })`.
- The email template must include `{{ .Token }}` to send a code instead of only a link.
- Verify the user on the server for every protected action. Never trust a user or child ID sent by the browser.
- The secret key is server-only and never in a `NEXT_PUBLIC_` variable.
- Show the same message whether or not an email is registered.
 
## F. Playground details
 
- Messages to the worker: `run`, `check`, `stop`. Replies: `ready`, `stdout`, `input-request`, `result`, `error`.
- Start with a 5-second execution limit, not counting time waiting for input, and cap output at 10,000 characters.
- Each run starts with a fresh namespace.
- Interrupting Pyodide and blocking `input()` need `SharedArrayBuffer`, which requires cross-origin isolation headers (`Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`). Test that CAPTCHA, fonts and other assets still work with them.
- Block the worker from using site credentials or calling the app's APIs. A Web Worker alone is not a security sandbox; propose and test the isolation method.
 
## G. Worked example exercise
 
Follow this shape for every exercise.
 
```json
{
  "id": "w05-m02-e03",
  "concepts": ["input", "int-conversion", "multiplication"],
  "requires": ["print", "variables", "input", "int-conversion", "multiplication"],
  "goal": "Read the price of one mango, then how many mangoes. Print the total.",
  "starter": "price = input()\ncount = input()\n",
  "tests": [
    {"stdin": "20\n3\n", "stdout": "60\n", "hidden": false},
    {"stdin": "7\n5\n", "stdout": "35\n", "hidden": true},
    {"stdin": "50\n0\n", "stdout": "0\n", "hidden": true}
  ],
  "solution": "price = int(input())\ncount = int(input())\nprint(price * count)\n",
  "wrong": [
    {"code": "price = input()\ncount = input()\nprint(price * count)\n", "expect": "TypeError"},
    {"code": "price = int(input())\ncount = int(input())\nprint(price + count)\n", "expect": "fail"}
  ],
  "hints": [
    "What kind of thing does input() give you: text or a number?",
    "int() turns the text \"20\" into the number 20.",
    "For pens: price = int(input()). Do the same for the count, then use *."
  ]
}
```
 
In this exercise, `input()` has no prompt text, because a prompt would be added to the checked output. Explain that to the child in the task text.
 
## H. Friendly error messages
 
| Python error | Companion says |
| --- | --- |
| `SyntaxError` | Python can't read this line yet. Check brackets, quotes and colons. |
| `IndentationError` | Check the spaces at the start of this line. |
| `NameError` | Python doesn't know this name. Is it spelled the same, and created first? |
| `TypeError` | These kinds of values don't work together. Is one of them text? |
| `ValueError` | The value isn't in the form Python expected. |
| `IndexError` | That position is past the end. Counting starts at 0. |
| `KeyError` | That key isn't in the dictionary. |
| `ZeroDivisionError` | You can't divide by zero. |
 
The real error can be on an earlier line than the one reported; say so for syntax errors. Test each message with real code.
 
## I. Edge cases to test
 
Empty code, infinite loop, endless printing, deep recursion, very large list, wrong or expired OTP, double-clicked submit, two tabs open, lost connection during submit, midnight streak boundary, content updated mid-lesson, typed URL of a locked lesson, long nickname, 200% browser zoom.
 
## J. Report format after every phase
 
1. Built.
2. Verified, with commands and results.
3. Assumed or unknown.
4. Failed or unfinished.
5. Questions for the owner.
 
Then stop.
 