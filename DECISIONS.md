# Decisions Log

Record every architectural, product, and library decision here. Before using a library feature, check official documentation for the installed version and log the version and doc URL here.

---

## ADR-001: Repository organization and Git hygiene (Phase 0)

- **Date:** 2026-12-22
- **Status:** Accepted (pending owner review of Phase 0)
- **Context:** The workspace started as a single unversioned markdown brief (`Build brief a Python adventure site for grades 4–7.md`).
- **Decision:**
  - Initialize Git on `main` and connect to `https://github.com/misbah-ullah01/pylo.git`.
  - Move the build brief to `docs/BRIEF.md` to avoid spaces and special characters in file paths.
  - Place Phase 0 deliverables at `PLAN.md` and `docs/wireframes.md`, with living logs at `DECISIONS.md`, `PROGRESS.md`, and `CREDITS.md`.
  - Add `.gitignore` covering Node/Next.js build outputs, `.env*` secrets, Playwright/Vitest artifacts, Supabase local temp files, and OS/editor files.
- **Verification:** Verified locally with `git status` and `git remote -v`.

## ADR-002: Curriculum storage vs. Postgres tables (Phase 0)

- **Date:** 2026-12-22
- **Status:** Proposed (pending owner approval)
- **Context:** `docs/BRIEF.md` specifies that curriculum lives in repository files (Section D) while Phase 0 lists `worlds`, `modules`, `lessons`, `exercises`, `content_versions`, and `audit_log` in the data model.
- **Decision:**
  - Store curriculum source of truth in versioned JSON/Markdown files under `content/` in this repository, validated in CI before deployment.
  - Mirror published curriculum metadata (`worlds`, `modules`, `lessons`, `exercises`) and immutable snapshots (`content_versions`) into Postgres during publish/deploy (and from the Phase 7 admin editor) so foreign keys (`attempts`, `progress`), prerequisite checks, and `content_version` auditing are enforced server-side.
- **Verification:** Assumed — no database or code created yet in Phase 0.

## ADR-003: Pyodide Web Worker isolation strategy (Phase 0)

- **Date:** 2026-12-22
- **Status:** Proposed (to be verified against official docs and tested in Phase 2)
- **Context:** Section F requires `SharedArrayBuffer` (needing COOP/COEP headers) for interrupting Pyodide and blocking `input()`, and notes that a same-origin Web Worker alone is not a security sandbox because it can still issue same-origin `fetch()` calls with cookies or call app APIs.
- **Decision:**
  - Propose hosting the Pyodide runner inside a dedicated sandboxed `<iframe sandbox="allow-scripts">` served from a separate, cookieless origin (or opaque origin) that spawns the Pyodide Web Worker and communicates with the parent app strictly via `postMessage` (with strict message schema validation).
  - Verify COOP/COEP (`Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`) compatibility with fonts, CAPTCHA, and Supabase Auth in Phase 2 before locking the implementation.
- **Verification:** Assumed — requires official doc checks and browser prototyping in Phase 2.

## ADR-004: Owner Product Decisions & 30-Day Local Code Drafts (Phase 0)

- **Date:** 2026-12-22
- **Status:** Accepted
- **Context:** Owner answered all Phase 0 product questions.
- **Decision:**
  - Product name: **Pylo**; **free**, **English-only**, **home** use, **online** progress saving, **\$0** budget (free tiers only).
  - Server `attempts` table stores only outcomes (`passed`, `hints_used`, `content_version`, `created_at`), never child source code.
  - Child code written in lesson editors and `/studio` is persisted locally in the browser with a **30-day TTL** (auto-pruned after 30 days).
  - Companion mascot: **Pip**, an original baby snow leopard cub (4+ expressions).
- **Verification:** Confirmed directly by owner in conversation.

## ADR-005: Phase 1 Core Stack & Pinned Versions

- **Date:** 2026-12-22
- **Status:** Accepted
- **Context:** Phase 1 requires Next.js + TypeScript + Tailwind CSS + Playwright + axe-core with Baloo 2 and Nunito fonts and deliberate light/dark modes.
- **Pinned versions & official docs consulted:**
  - `next@16.5.3`, `react@19.3.1`, `react-dom@19.3.1` — `https://nextjs.org/docs` (App Router, `next/font/google`)
  - `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.3.5`, `postcss@8.5.35` — `https://tailwindcss.com/docs` (CSS-first `@import "tailwindcss"`, `@theme inline`, `@custom-variant dark`)
  - `typescript@7.1.2`
  - `lucide-react@1.95.0` — crisp outline icons for UI controls
  - `@playwright/test@1.66.1`, `@axe-core/playwright@4.14.1` — `https://playwright.dev/docs/accessibility-testing` (WCAG 2.2 AA tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22a`, `wcag22aa`)
- **Theme toggle approach:** Custom lightweight client provider setting `data-theme="light" | "dark"` on `<html>` with an inline pre-hydration script to prevent flash of wrong theme, paired with Tailwind v4 `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));`.
- **Verification:** Installed via `npm install` and verified in Phase 1 build & Playwright runs.

## ADR-006: Phase 2 Blocks, CodeMirror 6, and Pyodide Web Worker Architecture

- **Date:** 2026-12-22
- **Status:** Accepted
- **Pinned versions & official docs consulted:**
  - Pyodide runtime `v0.27.5` (loaded in Web Worker from `https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.mjs`, verified `Cross-Origin-Resource-Policy: cross-origin` + `Access-Control-Allow-Origin: *`) — `https://pyodide.org/en/stable/`
  - `blockly@13.5.1` (`blockly` + `blockly/python`) — `https://developers.google.com/blockly`
  - `codemirror@6.0.2`, `@codemirror/lang-python@6.2.1`, `@codemirror/view@6.44.4`, `@codemirror/state@6.7.6` — `https://codemirror.net/docs/`
  - `vitest@5.1.2` — unit tests for error parsing and 30-day draft retention
- **Cross-Origin Isolation & Security Lockdown:**
  - `next.config.ts` sets `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` so `SharedArrayBuffer` works for `pyodide.setInterruptBuffer()` and blocking `input()` via `Atomics.wait()`.
  - After Pyodide boots in `public/workers/pyodide-worker.js`, `fetch`, `XMLHttpRequest`, `WebSocket`, and `EventSource` are locked down (non-writable/non-configurable throwing stubs) so child code cannot call app APIs or use site credentials.
  - Production hardening note (Phase 3/8): when deploying with Supabase Auth cookies and CAPTCHA, verify CAPTCHA compatibility with COEP (or scope COOP/COEP to `/lesson/*` and `/studio` routes) and consider hosting the runner on a dedicated cookieless origin.
- **Verification:** Verified via Vitest (`npm run test:unit`) and Playwright (`npm run test:e2e`).

## ADR-007: Phase 3 Accounts, Auth OTP, Picture PINs, RLS & Header Scoping

- **Date:** 2026-12-22
- **Status:** Accepted
- **Pinned versions & official docs consulted:**
  - `@supabase/supabase-js@2.121.0`, `@supabase/ssr@0.12.7` — `https://supabase.com/docs/guides/auth/server-side/nextjs`
  - `zod@4.6.7` — strict server-side payload validation on every API route
- **Security decisions:**
  - **COOP/COEP scoping:** `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` are scoped to `/studio` and `/lesson/:path*` so Pyodide `SharedArrayBuffer` works while CAPTCHA on `/signup` is never blocked by COEP; standard security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`) apply to all routes.
  - **Picture PIN hashing:** Salted `crypto.scryptSync` (`scrypt$<salt>$<hash>`) with `crypto.timingSafeEqual`, 5-attempt limit, 15-minute lockout; `pinHash` is never returned to the browser.
  - **OTP abuse protection:** 60-second resend cooldown, max 5 requests per 15-minute window per email/IP, 10-minute expiry, CAPTCHA check, and identical generic UI response regardless of whether an email exists.
  - **RLS & Postgres migrations:** All 13 tables in `supabase/migrations/001_initial_schema.sql` have RLS enabled; `attempts` stores only outcomes (zero child source code per ADR-004); child deletion cascades across all child-linked tables.
- **Verification:** Verified via Vitest (`tests/unit/security.test.ts`) and Playwright (`tests/e2e/phase3-accounts-security.spec.ts`).

## ADR-008: Owner UX & Security Refinements (4-Digit PIN, Custom SVG Avatars, Zero-Start Progress, Earned Freezes, Parent Re-Auth Gate)

- **Date:** 2026-12-22
- **Status:** Accepted
- **Context:** Owner review of Phase 3 identified 7 UX/security gaps: raw system emojis looked inconsistent, Picture PIN was not preferred, Dialog focus stole cursor while typing nickname, fresh child accounts showed pre-seeded stars/streaks/unlocks, streak freezes weren't earned, children could navigate directly to `/parent`, and header still showed "Parent Login" when already signed in.
- **Decisions:**
  - Replace Picture PIN with a **4-digit numeric PIN** (salted `scrypt` hash + 5-attempt / 15-minute lockout).
  - Replace all raw emojis with original chunky-outlined SVG `<ChildAvatar />` badges and Lucide icons.
  - Fix `Dialog.tsx` `useEffect` dependency (`[open]` only, `onClose` via ref) so typing inside modal inputs never loses focus.
  - Start every fresh account at **0 stars, 0-day streak, 0 freezes, and only `w01-l01` unlocked**; persist completions via `POST /api/progress` with server-side prerequisite enforcement.
  - Award `+1` Streak Freeze (max 3) only when earned: every **3 consecutive streak days** OR upon first completion of a **World Boss Project**.
  - Lock the Parent Gate (`parentGateUnlocked: false`) whenever a child unlocks their profile; require fresh parent email OTP re-authentication to access `/parent`, create/delete children, or export data.
  - Make `AppHeader` and `/` dynamically session-aware (signed out vs. Parent Mode vs. Child Mode).
- **Verification:** Verified via Vitest (`tests/unit/security.test.ts`) and Playwright (`tests/e2e/phase3-accounts-security.spec.ts` + `tests/e2e/phase2-playground.spec.ts`).
