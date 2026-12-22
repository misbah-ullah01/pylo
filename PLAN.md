# Pylo — Phase 0 Plan

> **Status:** Approved by owner (Phase 0 complete; owner decisions recorded in `DECISIONS.md` ADR-004).
> **Source brief:** [docs/BRIEF.md](docs/BRIEF.md)
> **Wireframes:** [docs/wireframes.md](docs/wireframes.md)

---

## 1. Owner Decisions (Locked)

Owner answers from Phase 0 review (also logged in `DECISIONS.md` ADR-004):
- **Free or paid:** Free for now (non-commercial; Vercel Hobby eligible).
- **Language:** English only in v1.
- **Setting:** Home use.
- **Connectivity:** Online so progress is saved online.
- **Final name:** **Pylo**.
- **Monthly budget:** $0 (free tiers only).
- **Saved code retention:** No child code saved on the server (`attempts` stores only results); editor/canvas code drafts are saved locally in the browser for **30 days**.
- **Mascot:** **Pip** the baby snow leopard cub (original SVG mascot, 5 expressions).

<details>
<summary>Original Phase 0 questions (resolved)</summary>

1. **Free or paid?**
   - *Note:* Vercel's Hobby plan is strictly non-commercial. If Pylo will charge money (now or soon), we must budget for Vercel Pro. Payments are out of scope for v1 regardless (Brief §B).
2. **English only or Urdu too?**
   - Brief notes Urdu support is planned for after launch. Confirm whether v1 is **English-only** (using clear, Grade 4–7 Pakistan-friendly English examples like mangoes, rickshaws, cricket, PKR) while keeping strings structured for future i18n.
3. **Home, school, or both?**
   - v1 is parent/teacher-owned family accounts (Brief §Product rules, teacher classrooms are post-launch). Confirm whether v1 focuses on **home use** (1 parent + 1–5 children) or also needs light school-lab accommodation (e.g., higher child-per-account limit).
4. **Offline need?**
   - Pyodide and Blockly run in the browser, but accounts, unlocks, and progress require a connection. Should v1 handle **graceful offline recovery** (cached UI + clear "You're offline, reconnect to save" banner, no lost code in the editor) or full offline-first lesson packs (PWA)?
5. **Final name?**
   - Keep **Pylo** as the final product name, or do you have another name in mind?
6. **Monthly budget?**
   - What is the target monthly budget for hosting (Vercel), database/auth (Supabase), domain, and custom SMTP (e.g., Postmark/Resend/SES)?
7. **Saved code retention period** *(Brief §D)*:
   - How long should `attempts.code` and private `/studio` sketches be retained before automatic pruning (e.g., **180 days**, **1 year**, or until the parent deletes the child profile)?
8. **Mascot concept** *(for Phase 1)*:
   - Do you have a preference for our original companion mascot (e.g., a friendly markhor, snow leopard cub, robotic firefly, or red panda)?

</details>

---

## 2. User Journeys

### 2.1 Parent Journey

1. **Discover (`/`):** Visits home page, sees what Pylo teaches (blocks → Python → gentle AI), optionally tries the interactive 1-minute sample puzzle without signing up, and clicks **Create Parent Account**.
2. **Sign up & Verify (`/signup` → `/verify`):**
   - Enters email address and completes CAPTCHA.
   - Server triggers Supabase Auth `signInWithOtp({ email })` via custom SMTP (SPF/DKIM/DMARC). UI always shows the same generic message ("If that email is valid, we sent a 6-digit code") to prevent account enumeration.
   - Enters 6-digit code within 10 minutes. Resend button is disabled on a 60-second cooldown.
3. **Verifiable Parental Consent & Child Setup (`/profiles`):**
   - Reads plain-language privacy notice (what we collect: nickname, avatar, grade, progress; what we never do: ads, trackers, chat, public profiles).
   - Completes verifiable parental consent step (recorded in `consents` with `notice_version`, `method`, `given_at`).
   - Adds a child profile: nickname (max 24 chars), preset avatar (no uploads), grade (4–7), timezone (defaults to `Asia/Karachi`), and a 4-picture PIN (hashed server-side).
4. **Handoff:** Hands the phone/laptop to the child on `/profiles`.
5. **Review, Export & Delete (`/parent`):**
   - Clicking **Parent Area** requires re-authentication (fresh OTP or recent parent session check) so a child cannot wander into account controls.
   - Views each child's completed lessons, star counts, streak, strengths, and concepts needing practice.
   - Can export all family data as JSON, withdraw consent, or permanently delete a child profile (or the entire parent account), which cascades and removes all child rows.

### 2.2 Child Journey

1. **Profile Entry (`/profiles`):** Taps their own avatar and enters their 4-picture PIN (rate-limited with friendly lockout cooldown on repeated wrong tries).
2. **World Map (`/map`):** Sees a storybook path of Worlds 1–13 with clear visual states (Locked, Up Next, Completed), total stars, and current streak (with rest days/freezes). One obvious primary button: **Continue Adventure**.
3. **Lesson Flow (`/lesson/[id]`):** Follows the 8-step pattern (10–20 minutes, one new idea):
   - **Story** — Short illustrated hook with the companion mascot.
   - **Puzzle** — Warm-up (block maze, code jigsaw, spot the bug, or predict output).
   - **Predict** — Read a short snippet and guess what happens before running it.
   - **Run** — Execute in browser (Blockly or Pyodide) and compare with prediction.
   - **Investigate** — Guided question on *why* it behaved that way.
   - **Modify** — Tweak starter code to change the output.
   - **Make** — Solve the exercise goal with starter code, visible tests, and hidden tests.
   - **Recall (3 questions)** — Quick spaced check to lock in the concept.
4. **Hints & Friendly Errors:** If stuck or an error occurs, the companion shows a friendly explanation above the real Python traceback (never silently rewriting the child's code) and offers up to 3 progressive pre-written hints.
5. **Rewards & Progression:**
   - **1 star:** Passing the core tests (unlocks the next core lesson server-side).
   - **2 stars:** Meeting the concept goal (e.g., using a loop instead of copy-pasting).
   - **3 stars:** Completing the optional stretch goal.
   - Stars and streaks unlock cosmetic extras only (avatars, studio themes, badges).
6. **Creative Studio (`/studio`):** Free Blockly or Python coding saved privately to the child's profile (never public).
7. **Boss Project & Certificate:** Completing all modules in a world unlocks its Boss Project and a printable/downloadable world certificate.

### 2.3 Admin Journey

1. **Authenticate (`/admin`):** Logs in with email + mandatory MFA (TOTP). Role verified server-side.
2. **Inspect & Edit:** Browses Worlds → Modules → Lessons → Exercises, reviews "Report a mistake" flags, and edits draft content.
3. **Validate & Preview:** Runs automated content checks (Pyodide execution of starter/solution/wrong solutions, prerequisite graph check) and previews the lesson exactly as a child sees it.
4. **Publish:** Publishes a new immutable `content_versions` entry; action is written to `audit_log`. In-progress child attempts retain their original `content_version` so mid-lesson updates never corrupt an active run.

### 2.4 Key Edge-Case Flows (Brief §I)

- **Typed URL of locked lesson:** Server checks prerequisite completion; redirects child to `/map` with a friendly companion toast ("Finish the previous stop first!").
- **Lost connection during submit:** Client preserves code in memory/local draft, shows a child-friendly offline banner, and retries submission cleanly with an idempotency key (also preventing double-click duplicate writes).
- **Two tabs open:** Server uses `UPSERT` / unique constraints on `(child_id, exercise_id)` and keeps the highest star count; UI refreshes state on focus.
- **Midnight streak boundary:** Streak day calculation uses `child_profiles.timezone` on the server, never the browser clock alone.

---

## 3. System Architecture

```mermaid
flowchart TB
  subgraph Browser["User Browser (Phone / Desktop)"]
    UI["Next.js App Router UI\n(React, Tailwind, WCAG 2.2 AA)"]
    Blockly["Blockly Workspace\n(Live Python Generator)"]
    Editor["CodeMirror 6 Editor\n(Syntax Highlight + Line Errors)"]
    subgraph Sandbox["Isolated Runner Frame\n(Cookieless Origin + sandbox='allow-scripts')"]
      Worker["Pyodide Web Worker\n(SharedArrayBuffer + 5s timeout + 10k char cap)"]
    end
    UI <--> Blockly
    UI <--> Editor
    UI <-->|"Strict postMessage\n(run, check, stop / ready, stdout, input-request, result, error)"| Sandbox
  end

  subgraph EdgeServer["Vercel (Next.js Server Actions & Route Handlers)"]
    AuthMW["Session & Role Verification\n(Never trusts client child_id)"]
    ProgAPI["Progress, Unlock, Streak & Reward Engine\n(Server-authoritative)"]
    AdminAPI["Admin Publish & Audit API\n(MFA required)"]
    ContentLoader["Versioned Curriculum Loader\n(Repo content/ files)"]
  end

  subgraph Supabase["Supabase"]
    SupaAuth["Supabase Auth\n(6-digit Email OTP + Admin MFA)"]
    SupaDB["Postgres with RLS\n(parents, child_profiles, consents, attempts, progress, streaks, rewards, content_versions, audit_log)"]
  end

  SMTP["Custom SMTP\n(SPF, DKIM, DMARC)"]
  CAPTCHA["CAPTCHA Verification"]

  UI <-->|"HTTPS (No child code sent for execution)"| EdgeServer
  EdgeServer <--> SupaAuth
  EdgeServer <--> SupaDB
  EdgeServer --> CAPTCHA
  SupaAuth --> SMTP
```

### Key Architectural Guarantees

1. **Zero Server-Side Child Code Execution:** All Python and Blockly code executes exclusively inside the browser's Pyodide Web Worker. The server only receives structured attempt payloads (code text for saving, pass/fail results, and test verification metadata).
2. **Worker Isolation & Cross-Origin Isolation (Brief §F):**
   - Interrupting infinite loops and blocking `input()` require `SharedArrayBuffer`, which requires `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` headers.
   - Because a same-origin Web Worker can still call same-origin APIs with session cookies, we propose serving the Pyodide runner inside a **cookieless sandboxed `<iframe sandbox="allow-scripts">`** (or dedicated isolated subdomain with `Cross-Origin-Resource-Policy`) that communicates with the main app strictly via validated `postMessage` envelopes.
   - This design and its compatibility with fonts, CAPTCHA, and Supabase Auth will be verified empirically in **Phase 2**.
3. **Server-Authoritative Unlocks & Rewards:**
   - The browser cannot directly insert/update `progress`, `streaks`, or `rewards`.
   - Every mutation goes through a Next.js server route/action that verifies the authenticated parent session, confirms the `child_id` belongs to that `parent_id`, checks lesson prerequisites, and writes via the server-only Supabase key (never exposed in `NEXT_PUBLIC_*`).
4. **Curriculum Source of Truth:**
   - Lessons and exercises live as reviewed, CI-tested files under `content/` in Git.
   - On deploy/publish, metadata and immutable snapshots are synced to Postgres (`worlds`, `modules`, `lessons`, `exercises`, `content_versions`) so relational integrity, prerequisite enforcement, and admin versioning work seamlessly.

---

## 4. Data Model

All 13 entities specified in Phase 0 and Section D:

```mermaid
erDiagram
  parents ||--o{ child_profiles : owns
  parents ||--o{ consents : gives
  child_profiles ||--o{ consents : covers
  child_profiles ||--o{ attempts : submits
  child_profiles ||--o{ progress : earns
  child_profiles ||--|| streaks : tracks
  child_profiles ||--o{ rewards : unlocks

  worlds ||--o{ modules : contains
  modules ||--o{ lessons : contains
  lessons ||--o{ exercises : contains
  content_versions ||--o{ attempts : snapshots
  exercises ||--o{ attempts : targeted_by
  exercises ||--o{ progress : completed_for
```

### 4.1 User, Consent & Progress Tables (Postgres, RLS Enabled)

| Table | Columns & Constraints | RLS & Access Rules |
| --- | --- | --- |
| `parents` | `id uuid PK` (= `auth.users.id`), `role text default 'parent' check (role in ('parent','admin'))`, `created_at timestamptz not null` | Parent can `SELECT` own row only (`id = auth.uid()`). Created server-side on first verified login. |
| `child_profiles` | `id uuid PK`, `parent_id uuid FK -> parents(id) on delete cascade`, `nickname text not null check (char_length(nickname) between 1 and 24)`, `avatar text not null`, `grade smallint not null check (grade between 4 and 7)`, `pin_hash text not null`, `pin_failed_attempts smallint default 0`, `pin_locked_until timestamptz`, `timezone text not null default 'Asia/Karachi'`, `created_at timestamptz not null` | Parent can `SELECT` own children (`parent_id = auth.uid()`). Mutations go through server actions that verify consent, hash PINs (Argon2id/scrypt), and enforce lockout. `pin_hash` is never selected into client payloads. |
| `consents` | `id uuid PK`, `parent_id uuid FK -> parents(id) on delete cascade`, `child_id uuid FK -> child_profiles(id) on delete cascade`, `notice_version text not null`, `method text not null`, `given_at timestamptz not null`, `withdrawn_at timestamptz` | Parent can `SELECT` own rows. Inserts/withdrawals handled server-side and logged to `audit_log`. |
| `attempts` | `id uuid PK`, `child_id uuid FK -> child_profiles(id) on delete cascade`, `exercise_id text FK -> exercises(id)`, `content_version text FK -> content_versions(version)`, `passed boolean not null`, `hints_used smallint not null default 0`, `created_at timestamptz not null` | Parent can `SELECT` attempts for own children. Inserts are server-only after verifying `child_id` ownership and prerequisite unlock. **No child code is stored on the server** per owner decision; editor/canvas drafts are stored locally in the browser for 30 days. |
| `progress` | `child_id uuid FK -> child_profiles(id) on delete cascade`, `exercise_id text FK -> exercises(id)`, `stars smallint not null check (stars between 0 and 3)`, `completed_at timestamptz not null`, `PRIMARY KEY (child_id, exercise_id)` | Parent can `SELECT` own children's progress. **No client `INSERT`/`UPDATE`/`DELETE`**; server-only upsert keeping `GREATEST(existing.stars, new.stars)`. |
| `streaks` | `child_id uuid PK FK -> child_profiles(id) on delete cascade`, `current int not null default 0`, `longest int not null default 0`, `last_active_date date`, `freezes smallint not null default 1`, `rest_days_used smallint not null default 0` | Parent can `SELECT` own children's streaks. Server-only updates using `child_profiles.timezone`. |
| `rewards` | `child_id uuid FK -> child_profiles(id) on delete cascade`, `reward_id text not null`, `earned_at timestamptz not null`, `PRIMARY KEY (child_id, reward_id)` | Parent can `SELECT` own children's rewards. Server-only inserts when star/streak/world milestones are met. |

### 4.2 Curriculum & Governance Tables (Synced from Repo `content/` + Admin Editor)

| Table | Columns & Constraints | RLS & Access Rules |
| --- | --- | --- |
| `worlds` | `id text PK` (e.g. `w01`), `slug text unique not null`, `title text not null`, `theme text not null`, `order_index smallint unique not null`, `is_optional boolean default false`, `published_version text` | Public `SELECT` for published rows; write restricted to service role / admin publish pipeline. |
| `modules` | `id text PK` (e.g. `w01-m01`), `world_id text FK -> worlds(id)`, `title text not null`, `order_index smallint not null`, `unique (world_id, order_index)` | Public `SELECT` for published rows; write restricted to publish pipeline. |
| `lessons` | `id text PK` (e.g. `w01-m01-l01`), `module_id text FK -> modules(id)`, `title text not null`, `order_index smallint not null`, `prerequisite_lesson_id text FK -> lessons(id)`, `concepts text[] not null`, `unique (module_id, order_index)` | Public `SELECT` for published rows; write restricted to publish pipeline. |
| `exercises` | `id text PK` (e.g. `w05-m02-e03`), `lesson_id text FK -> lessons(id)`, `kind text not null`, `order_index smallint not null`, `requires text[] not null`, `concepts text[] not null`, `unique (lesson_id, order_index)` | Public `SELECT` for published metadata; hidden tests live in versioned content bundle / server-checked payload as needed. |
| `content_versions` | `version text PK` (semver or git SHA + timestamp), `published_by uuid FK -> parents(id)`, `changelog text`, `checksum text not null`, `published_at timestamptz not null` | Public `SELECT`; immutable append-only inserts by admin publish pipeline. |
| `audit_log` | `id bigint generated always as identity PK`, `actor_id uuid`, `actor_role text not null`, `action text not null`, `target_type text not null`, `target_id text`, `metadata jsonb not null default '{}'`, `created_at timestamptz not null default now()` | **No PII in `metadata`**. Admin-only `SELECT`; append-only server inserts. Tracks consent changes, child deletions, admin publishes, and security lockouts. |

### 4.3 Cascading Deletion & Privacy Guarantee

- Deleting a `child_profiles` row cascades to `consents`, `attempts`, `progress`, `streaks`, and `rewards`.
- Deleting a `parents` row cascades to all `child_profiles` and `consents`, and triggers Supabase Auth user deletion.
- No child email, real full name, phone number, photo, or precise location is ever stored.

---

## 5. Threat Model

| # | Threat | Impact | Mitigation |
| --- | --- | --- | --- |
| 1 | **Cross-family data access (IDOR / broken access control)** | High — parent or child reads/edits another family's data. | Mandatory RLS on every table (`parent_id = auth.uid()`). Server actions never trust a client-supplied `parent_id` or `child_id` without verifying ownership. Automated multi-family isolation tests in Phase 3. |
| 2 | **Child code escapes Pyodide to steal session cookies or call app APIs** | High — account takeover or tampering via malicious code pasted into playground. | No server-side execution. Run Pyodide inside a cookieless sandboxed `<iframe sandbox="allow-scripts">` + Web Worker; communicate only via strict `postMessage` schema. Set strict CSP and `HttpOnly; Secure; SameSite=Lax` cookies on the main app. |
| 3 | **Browser freeze / DoS via infinite loop, endless `print()`, deep recursion, or huge list** | Medium — ruins child experience or crashes low-cost Android browser. | `SharedArrayBuffer` interrupt buffer with 5-second CPU timeout (excluding time waiting for `input()`), 10,000-character stdout cap, fresh Python namespace per run, and Stop button that terminates and respawns the worker if needed. |
| 4 | **OTP abuse, brute force, or email bombing / account enumeration** | High — SMTP quota exhaustion, spam, or unauthorized parent login. | CAPTCHA before sending OTP, 60-second resend cooldown, per-IP and per-email rate limits, OTP expiry ≤ 10 minutes, identical UI response whether email exists or not, custom SMTP with SPF/DKIM/DMARC. |
| 5 | **Picture PIN brute force** | Medium — sibling or unauthorized user unlocks another child's profile on a shared device. | Store only salted slow hashes (`pin_hash`), never plaintext. Increment `pin_failed_attempts` server-side; apply exponential lockout after repeated failures; parent can reset PIN after re-authenticating. |
| 6 | **Client-side tampering with stars, streaks, or unlocks** | Medium — bypassing curriculum prerequisites. | Browser cannot write to `progress`, `streaks`, or `rewards`. Server verifies prerequisites and computes unlocks/streaks/rewards. |
| 7 | **Secret leakage to browser** | High — full database compromise. | Supabase service-role key and SMTP credentials are server-only env vars (never `NEXT_PUBLIC_*`), verified by CI check and build inspection. |
| 8 | **Admin account compromise** | High — malicious content injection to children. | Mandatory MFA for admin accounts, server-side role verification on every `/admin` route, immutable `content_versions`, and append-only `audit_log`. |
| 9 | **Accidental PII in logs or analytics** | High — child privacy violation. | Zero third-party ad/analytics trackers. Structured server logging strips emails, nicknames, code payloads, and IP addresses (or hashes/redacts before logging). |
| 10 | **COOP/COEP breaks third-party assets (CAPTCHA, fonts)** | Medium — broken sign-up or missing fonts. | Self-host Baloo 2 and Nunito fonts (`next/font/google` self-hosted at build time). Scope COOP/COEP headers carefully (or isolate on playground/lesson routes if needed) and verify CAPTCHA + fonts in Phase 2. |

---

## 6. Content File Format

Curriculum lives in version-controlled files under `content/` so every lesson is diffable, reviewable by a human, and checked in CI before deployment.

### 6.1 Directory Layout

```text
content/
  curriculum.json                 # Ordered list of world IDs + global concept glossary
  worlds/
    w01-robot-village/
      world.json                  # World metadata, theme, boss project ref, certificate text
      m01-first-steps/
        module.json               # Module metadata, ordered lesson IDs
        l01-move-the-robot/
          lesson.json             # 8-step lesson structure (story -> recall)
          exercises/
            w01-m01-e01.json      # Exercise definition (starter, tests, solution, wrong, hints)
```

### 6.2 `lesson.json` Schema (8-Step Pattern)

```json
{
  "id": "w05-m02-l01",
  "worldId": "w05",
  "moduleId": "w05-m02",
  "title": "Mango Market Math",
  "estimatedMinutes": 15,
  "newConcept": "int-conversion",
  "concepts": ["input", "int-conversion", "multiplication"],
  "requires": ["print", "variables", "input"],
  "prerequisiteLessonId": "w05-m01-l03",
  "steps": {
    "story": {
      "companionExpression": "excited",
      "text": "Amina is helping at the mango stall in Multan..."
    },
    "puzzle": {
      "kind": "predict-output",
      "prompt": "What does '20' + '20' make in Python?",
      "choices": ["40", "2020", "Error"],
      "answerIndex": 1,
      "explanation": "Quotes make text, so + joins text side by side!"
    },
    "predict": {
      "code": "price = input()\nprint(price)\n",
      "sampleInput": "20\n",
      "question": "Is price stored as text or a number?"
    },
    "run": {
      "starter": "price = int(input())\nprint(price * 2)\n",
      "sampleInput": "20\n"
    },
    "investigate": {
      "question": "What happens if you remove int() and run it again?",
      "expectedTakeaway": "Multiplying text repeats it instead of doing math."
    },
    "modify": {
      "exerciseId": "w05-m02-e02"
    },
    "make": {
      "exerciseId": "w05-m02-e03",
      "starCriteria": {
        "oneStar": "All visible and hidden tests pass.",
        "twoStars": "Uses int() conversion without hardcoding outputs.",
        "threeStars": "Completes the stretch goal (apply a 5 PKR discount)."
      }
    },
    "recall": [
      {
        "question": "What type does input() always return?",
        "choices": ["A number (int)", "Text (str)", "True or False"],
        "answerIndex": 1
      },
      {
        "question": "Which function turns \"15\" into the number 15?",
        "choices": ["str()", "int()", "print()"],
        "answerIndex": 1
      },
      {
        "question": "Why did we leave input() empty in this task?",
        "choices": [
          "Prompt text would be printed and change the checked output",
          "Python forbids text inside input()",
          "It runs faster"
        ],
        "answerIndex": 0
      }
    ]
  }
}
```

### 6.3 `exercise.json` Schema (Aligned with Brief §G)

```json
{
  "id": "w05-m02-e03",
  "kind": "python-code",
  "concepts": ["input", "int-conversion", "multiplication"],
  "requires": ["print", "variables", "input", "int-conversion", "multiplication"],
  "goal": "Read the price of one mango, then how many mangoes. Print the total. Leave input() empty so extra prompt text is not printed.",
  "starter": "price = input()\ncount = input()\n",
  "tests": [
    { "stdin": "20\n3\n", "stdout": "60\n", "hidden": false },
    { "stdin": "7\n5\n", "stdout": "35\n", "hidden": true },
    { "stdin": "50\n0\n", "stdout": "0\n", "hidden": true }
  ],
  "solution": "price = int(input())\ncount = int(input())\nprint(price * count)\n",
  "wrong": [
    { "code": "price = input()\ncount = input()\nprint(price * count)\n", "expect": "TypeError" },
    { "code": "price = int(input())\ncount = int(input())\nprint(price + count)\n", "expect": "fail" }
  ],
  "hints": [
    "What kind of thing does input() give you: text or a number?",
    "int() turns the text \"20\" into the number 20.",
    "For pens: price = int(input()). Do the same for the count, then use *."
  ]
}
```

Supported `kind` values: `block-maze`, `code-jigsaw`, `spot-the-bug`, `predict-output`, `python-code`, `turtle-draw`, `boss-project`.

### 6.4 Automated Content Checks (CI Gate from Phase 4 onward)

1. Schema validation (Zod/JSON Schema) for every `world.json`, `module.json`, `lesson.json`, and `exercise.json`.
2. Concept dependency check: every concept in `requires` must be introduced in the current or an earlier prerequisite lesson.
3. Unlock graph check: DAG with no cycles and no unreachable worlds/lessons.
4. Execution check on the pinned Pyodide Python version:
   - `solution` passes 100% of visible and hidden `tests`.
   - Every entry in `wrong` fails with the expected exception type or `fail`.
   - Every code snippet in `story`/`predict`/`run` executes cleanly with matching output.
5. Completeness check: exactly 3 `hints` per exercise, 3 `recall` questions per lesson, non-empty child-friendly `goal`.
