# Progress Log

## Current Phase: Phase 1 — Design system

| Phase | Name | Status | Notes |
| --- | --- | --- | --- |
| 0 | Plan | **Done** | Owner answered all questions and approved plan. |
| 1 | Design system | In Review (awaiting owner approval) | Next.js 16 + Tailwind v4 + Pip mascot (5 expressions) + core components + 4 sample screens verified with Playwright & axe (11/11 passed). |
| 2 | Blocks and playground prototype | Not started | — |
| 3 | Accounts and security | Not started | — |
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
- [ ] Owner approves Phase 1 design system
