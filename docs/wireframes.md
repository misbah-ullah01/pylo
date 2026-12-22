# Pylo — Wireframes (Phone & Desktop)

> **Target viewports:** Phone `360×800`, Tablet `768×1024`, Desktop `1366×768` and `1920×1080`.
> **Design constraints:** Storybook game feel, chunky outlines, Baloo 2 headings + Nunito body, light & dark modes, WCAG 2.2 AA contrast, ≥44×44 px touch targets, zero horizontal scroll, **one clear next action per screen**.

---

## 1. Visitor Landing (`/`)

### Phone (`360×800`)
```text
+----------------------------------+
| [Pylo Logo]         [Log In] [☀] |
+----------------------------------+
|                                  |
|     [ Companion Illustration ]   |
|                                  |
|   Learn Python Like an Adventure |
|   Blocks -> Real Python -> AI    |
|   For Grades 4-7 • Safe & Ad-Free|
|                                  |
|   [  Start Free Adventure ->  ]  |  <- Primary CTA (≥48px tall)
|   [   Try a 1-Minute Puzzle   ]  |  <- Scrolls to demo
|                                  |
+----------------------------------+
|  TRY A PUZZLE (No Sign-Up)       |
|  +----------------------------+  |
|  | [Robot Grid 4x4]           |  |
|  | [Move] [Turn Right] [Run]  |  |
|  +----------------------------+  |
+----------------------------------+
|  FOR PARENTS                     |
|  • No ads, no chat, no trackers  |
|  • Parent owns account           |
|  • Runs safely in the browser    |
+----------------------------------+
```

### Desktop (`1366×768`)
```text
+----------------------------------------------------------------------+
| [Pylo Logo]    How It Works    Curriculum    For Parents  [Log In][☀]|
+----------------------------------------------------------------------+
|                                    |                                 |
|  Learn Python Like an Adventure    |    +-------------------------+  |
|  Blocks -> Real Python -> AI       |    |  Interactive Hero Demo  |  |
|  Safe, ad-free coding for          |    |  [Robot Grid + Blocks]  |  |
|  grades 4-7.                       |    |  [ ▶ Run Robot ]        |  |
|                                    |    +-------------------------+  |
|  [ Start Free Adventure -> ]       |                                 |
|                                    |                                 |
+----------------------------------------------------------------------+
|  [1. Play with Blocks]   [2. Write Real Python]   [3. Explore AI]    |
+----------------------------------------------------------------------+
|  Parent Safety Promise (No ads • Parent consent • Export/Delete)     |
+----------------------------------------------------------------------+
```

---

## 2. Parent Sign-Up & OTP Verify (`/signup`, `/verify`)

### Phone (`360×800`) — Centered Card on Desktop (`max-w-md`)
```text
+----------------------------------+    +----------------------------------+
| <- Back to Home            [☀]   |    | <- Change Email            [☀]   |
+----------------------------------+    +----------------------------------+
|                                  |    |                                  |
|  Parent Sign-Up / Log In         |    |  Check Your Email                |
|  Only parents or teachers create |    |  If that email is valid, we sent |
|  accounts. Kids never need email.|    |  a 6-digit code. (Expires 10m)   |
|                                  |    |                                  |
|  Parent Email                    |    |  [ _ ] [ _ ] [ _ ] [ _ ] [ _ ][_]|
|  [ parent@example.com         ]  |    |                                  |
|                                  |    |  [     Verify & Continue      ]  |
|  [     CAPTCHA Verification   ]  |    |                                  |
|                                  |    |  Resend code in 0:48             |
|  [    Send 6-Digit Code ->    ]  |    |                                  |
|                                  |    +----------------------------------+
|  Privacy Notice • Terms          |
+----------------------------------+
```

---

## 3. Child Profiles & Picture PIN (`/profiles`)

### Phone (`360×800`) & Desktop (`1366×768`, 2–4 column grid)
```text
+----------------------------------------------------------------------+
| [Pylo Logo]                                    [Parent Area 🔒] [☀]  |
+----------------------------------------------------------------------+
|                                                                      |
|                     Who is playing today?                            |
|                                                                      |
|    +-------------+   +-------------+   +-------------+               |
|    |  (Avatar 1) |   |  (Avatar 2) |   |     (+)     |               |
|    |    Amina    |   |    Bilal    |   |  Add Child  |               |
|    |   Grade 5   |   |   Grade 7   |   |  (Consent)  |               |
|    +-------------+   +-------------+   +-------------+               |
|                                                                      |
|  --- When child taps avatar: Picture PIN Modal ---                   |
|  +----------------------------------------------------+              |
|  |  Hi Amina! Tap your 4 secret pictures:             |              |
|  |           (●)  (●)  (○)  (○)                       |              |
|  |   [🐱] [🚀] [🥭] [🏏]                              |              |
|  |   [🤖] [🌟] [🐢] [🎸]       [⌫ Clear]  [Cancel]    |              |
|  +----------------------------------------------------+              |
+----------------------------------------------------------------------+
```

---

## 4. World Map (`/map`)

### Phone (`360×800`)
```text
+----------------------------------+
| [Avatar] Amina   ★ 14   🔥 4  [☀]|
+----------------------------------+
|  +----------------------------+  |
|  | NEXT UP: World 1 • Lesson 3|  |
|  | [  ▶ Continue Adventure  ] |  |  <- One clear primary action
|  +----------------------------+  |
|                                  |
|      (🔒) World 2: Loop Jungle   |
|           |                      |
|      (★2) World 1: Robot Village |
|           ├── [✓] L1 (★★★)       |
|           ├── [✓] L2 (★★☆)       |
|           └── [▶] L3 (Up Next)   |
|                                  |
+----------------------------------+
| [🗺 Map]   [🎨 Studio]  [👤 Swap]|  <- Bottom nav (≥48px targets)
+----------------------------------+
```

### Desktop (`1366×768`)
```text
+----------------------------------------------------------------------+
| [Pylo]  [🗺 World Map]  [🎨 Creative Studio]  | ★14  🔥4  [Amina] [☀]|
+----------------------------------------------------------------------+
|                                    |                                 |
|  Storybook Winding Path            |  Selected World Card            |
|                                    |  +---------------------------+  |
|   (✓) W1 Robot Village  ★★★        |  | World 1: Robot Village    |  |
|        \                           |  | Progress: 2 / 4 lessons   |  |
|         (▶) W2 Loop Jungle         |  |                           |  |
|        /                           |  | [✓] L1 First Steps   ★★★  |  |
|   (🔒) W3 Choice Castle            |  | [✓] L2 Turn & Loop   ★★☆  |  |
|        \                           |  | [▶] L3 Bug Hunt           |  |
|         (🔒) W4 Bridge to Python   |  | [🔒] Boss: Guide Home     |  |
|                                    |  |                           |  |
|                                    |  | [ ▶ Continue Lesson 3 ]   |  |
|                                    |  +---------------------------+  |
+----------------------------------------------------------------------+
```

---

## 5. Lesson Screen (`/lesson/[id]`)

### Phone (`360×800`) — Tabbed Workspace
```text
+----------------------------------+
| <- Map   L3: Mango Math  (4/8)   |
+----------------------------------+
| [Companion] "Use int() to turn   |
|  text into a number!"  [💡 Hint] |
+----------------------------------+
| [ Task ]  [ Code ]  [ Output ]   |  <- 3 clear tabs on small screens
+----------------------------------+
|  1 | price = int(input())        |
|  2 | count = int(input())        |
|  3 | print(price * count)        |
|    |                             |
|    | (Blockly or CodeMirror 6)   |
|    |                             |
+----------------------------------+
| [ ▶ Run ]  [ ■ Stop ] [ ✓ Check ]|  <- Sticky action bar (≥48px)
+----------------------------------+
```

### Desktop (`1366×768`) — Split View
```text
+----------------------------------------------------------------------+
| <- Map   World 5 • Lesson 3: Mango Market Math   [● ● ● ● ○ ○ ○ ○]   |
+----------------------------------------------------------------------+
| LEFT PANE (35%)             | RIGHT PANE (65%)                       |
|                             | [ Blocks | Python ] (World 4 bridge)   |
| [Companion Avatar]          | +------------------------------------+ |
| Goal:                       | | 1 | price = int(input())           | |
| Read the price of one mango | | 2 | count = int(input())           | |
| then how many mangoes...    | | 3 | print(price * count)           | |
|                             | +------------------------------------+ |
| [ 💡 Need a Hint? (0/3) ]   | [ ▶ Run ]   [ ■ Stop ]   [ ✓ Check ]   |
|                             | +------------------------------------+ |
| Tests:                      | | Output / Turtle Canvas             | |
|  ✓ 20, 3 -> 60              | | > 60                               | |
|  🔒 Hidden test 1           | | (Friendly error box appears here   | |
|  🔒 Hidden test 2           | |  above real Python error if any)   | |
| [Report a mistake]          | +------------------------------------+ |
+----------------------------------------------------------------------+
```

---

## 6. Creative Studio (`/studio`)

### Phone & Desktop
```text
+----------------------------------------------------------------------+
| <- Map   🎨 Creative Studio   [My Sketches v]   [+ New]   [💾 Save]  |
+----------------------------------------------------------------------+
| [ Blocks | Python ]  [ ▶ Run ]  [ ■ Stop ]  [ 🐢 Turtle | ⌨ Console ]|
+----------------------------------------------------------------------+
| Code / Blocks Workspace             | Live Output / Drawing Canvas   |
|                                     | (Saved privately to child      |
|                                     |  profile — never shared)       |
+----------------------------------------------------------------------+
```

---

## 7. Parent Dashboard (`/parent`)

### Phone & Desktop (Re-authentication Gate First)
```text
+----------------------------------------------------------------------+
| <- Profiles   Parent Dashboard                     [Sign Out]   [☀]  |
+----------------------------------------------------------------------+
| Child Selector:  [ Amina (Grade 5) ]   [ Bilal (Grade 7) ]           |
+----------------------------------------------------------------------+
| +------------------+  +------------------+  +---------------------+  |
| | Lessons Done     |  | Total Stars      |  | Current Streak      |  |
| | 6 / 48           |  | 14 ★             |  | 4 days (1 freeze)   |  |
| +------------------+  +------------------+  +---------------------+  |
|                                                                      |
| Strengths: Sequence, Loops          Needs Practice: int() conversion |
|                                                                      |
| Recent Activity (plain language, no jargon)                          |
| • Today: Completed "Mango Market Math" (★★☆, 1 hint used)            |
+----------------------------------------------------------------------+
| Privacy & Data Controls                                              |
| [ Reset Child PIN ]  [ Export Family Data (JSON) ]  [ Delete Child ] |
+----------------------------------------------------------------------+
```

---

## 8. Admin Content Editor (`/admin`, MFA Required)

### Desktop-First (Usable on Tablet/Phone)
```text
+----------------------------------------------------------------------+
| [Pylo Admin]   Version: v1.0.2   [MFA Active]            [Sign Out]  |
+----------------------------------------------------------------------+
| Curriculum Tree  | Editor (JSON / Form)       | Live Child Preview   |
| ▾ W1 Robot       | Title: [Mango Market Math] | [Simulated Lesson]   |
|   ▾ M1 Steps     | Starter:                   |                      |
|     • L1         |   price = input()          | [ Run CI Checks ]    |
|     • L2         | Tests / Solution / Wrong   |  ✓ Solution passes   |
| ▾ Flagged Issues | Hints (3/3)                |  ✓ Wrong fails       |
|   • 0 open       |                            | [ Publish Version ]  |
+----------------------------------------------------------------------+
```

---

## 9. Required UI States (Every Screen)

| State | Child Screens (`/map`, `/lesson`, `/studio`, `/profiles`) | Parent / Admin Screens |
| --- | --- | --- |
| **Loading** | Friendly companion animation + skeleton cards ("Waking up the robot…"). | Clean skeleton placeholders + status text. |
| **Empty** | Encouraging illustration + single primary action ("No sketches yet — make your first one!"). | Clear explanation + action button ("Add your first child profile"). |
| **Error** | Warm non-scary companion message + **Try Again** button ("Oops, something bumped! Let's try again."). | Actionable error with safe retry guidance (no raw stack traces). |
| **Offline** | Persistent banner ("No internet right now — your code is safe here. Reconnect to save!"). Editor stays usable if Pyodide is already loaded. | Clear offline notice disabling network mutations until reconnected. |
