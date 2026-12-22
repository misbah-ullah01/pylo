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
