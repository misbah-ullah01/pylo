# Progress Log

## Current Phase: Phase 3 — Accounts and security

| Phase | Name | Status | Notes |
| --- | --- | --- | --- |
| 0 | Plan | **Done** | Owner answered all questions and approved plan. |
| 1 | Design system | **Done** | Polished light/dark storybook theme, zero banding (`a1d1727`). |
| 2 | Blocks and playground prototype | **Done** | Pyodide v0.27.5 Web Worker, Blockly, CodeMirror 6, Turtle, 10 interactive lessons (`8102d57`). |
| 3 | Accounts and security | In Review (awaiting owner approval) | Supabase SSR + SQL RLS schema (`001_initial_schema.sql`), 6-digit OTP + CAPTCHA + rate limits, parental consent, scrypt Picture PINs + lockout, live `/`, `/signup`, `/verify`, `/profiles`, `/parent`, `/privacy`, `/admin`, export & cascading delete (10/10 Vitest + 15/15 Playwright passed). |
| 4 | Vertical slice | Not started | — |
| 5 | Improve from testing | Not started | — |
| 6 | Core course (Worlds 2–9) | Not started | — |
| 7 | Advanced worlds and adult tools | Not started | — |
| 8 | Launch | Not started | — |

## Phase 0 Checklist

- [x] Connect workspace to `https://github.com/misbah-ullah01/pylo` and add `.gitignore`
- [x] Reorganize directory (`docs/BRIEF.md`, `README.md`, `DECISIONS.md`, `PROGRESS.md`, `CREDITS.md`)
- [x] Draft open questions for owner in `PLAN.md`
- [x] Write user journeys for parent, child, and admin in `PLAN.md`
- [x] Draw architecture and data model (all 13 entities) in `PLAN.md`
- [x] Write threat model and content file format in `PLAN.md`
- [x] Sketch phone and desktop wireframes in `docs/wireframes.md`
- [x] Owner answers open questions
- [x] Owner approves `PLAN.md` and wireframes

## Phase 1 Checklist

- [x] Scaffold Next.js (TypeScript) + Tailwind CSS + Playwright + axe-core (pinned versions)
- [x] Define colour, type, spacing, and motion tokens for light and dark themes (Baloo 2 + Nunito)
- [x] Design Pip the Snow Leopard Cub mascot with 4+ expressions (Happy, Thinking, Cheering, Encouraging, Curious)
- [x] Build core components: buttons, cards, dialogs, tabs, progress stars
- [x] Build 4 screens with sample data: World Map, Lesson, Playground (Studio), Parent Dashboard
- [x] Verify light + dark themes at 360×800, 768×1024, 1366×768, 1920×1080 (no overlap, no horizontal scroll, ≥44px touch targets, axe WCAG 2.2 AA pass)
- [x] Owner approves Phase 1 design system

## Phase 2 Checklist

- [x] Verify official docs & pin versions for Pyodide, Blockly, CodeMirror 6, Vitest
- [x] Configure COOP/COEP headers & verify fonts/assets work with `SharedArrayBuffer`
- [x] Build Pyodide Web Worker (Run, Stop, 5s timeout excluding input wait, 10,000-char stdout cap, fresh namespace, network lockdown)
- [x] Support blocking `input()` (via `SharedArrayBuffer` + `Atomics.wait`) and turtle-style canvas drawing
- [x] Map all 8 Python errors to friendly Pip messages above real errors + line highlighting in CodeMirror 6
- [x] Build Blockly workspace with live Python view
- [x] Build exercise test runner (visible + hidden tests) and 30-day local draft persistence
- [x] Verify infinite loop, endless printing, deep recursion, large list, empty code, `input()`, turtle, blocks, and zero server-side code execution via Vitest + Playwright
- [ ] Owner approves Phase 2 (and confirms real-device Android / slow-connection check)
