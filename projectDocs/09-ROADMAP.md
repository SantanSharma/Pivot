# 09 — Roadmap

Mirrors `PIVOT_README.md` §14, restated with this project's actual phase status.

| Phase | Work | Gate | Status |
|---|---|---|---|
| 0. Discovery & questions | Inspect workspace, summarize intent, surface risks/decisions | Owner confirms direction | **Approved** 2026-12-16 |
| 1. Design & architecture | This `projectDocs/` set, wireframes, local HTML/CSS prototype, ERD, SSO↔Supabase bridging proposal, standards, test plan | Owner approves designs/architecture/scope/security plan before scaffolding | **Approved** 2026-12-17 (after one round of owner-requested UI fixes) |
| 2. Foundation | Angular 22 scaffold, Tailwind, app shell, ported SSO auth module, typed Supabase connection, migrations, RLS base, quality scripts | Show app shell/responsive nav, test SSO redirect + two-user isolation | **Done** 2026-12-17 — Supabase connection itself still pending (in-memory stores stand in; see 12-PROGRESS.md) |
| 3. Core application loop | Applications, atomic status/history, inline settings essentials, target, Dashboard, search/filter/archive | Add/update a job, accurate stats across refresh | **Done** 2026-12-17 (against the in-memory store) |
| 4. Tasks, reflection & profile | Tasks, Reflection & Strategy, My Profile, Echo button/panel shell (no live provider) | Full MVP page set working end to end, desktop + mobile | **Done** 2026-12-17 |
| 5. Growth & insights | Interviews, basic Insights, Resume Vault, Knowledge Library, full Settings | Interview prep + post-interview learning demonstrated | Not started |
| 6. AI read-only | Echo goes live: mock adapter, first real provider, context builder, conversations | Owner opts into provider cost, reviews outgoing data | Not started |
| 7. Extensions & AI actions | Second provider/switching, structured action proposals, Copilot feasibility spike | Approval/rejection/no-duplicate-write demonstrated | Not started |
| 8. Release hardening | Accessibility/performance, export/deletion, full E2E, deploy docs | Final test report, release checklist | Not started |

**Rule:** one phase at a time; demo + tests + doc update before asking to advance. If the owner approves only part of a phase, work only on that part. **Exception recorded 2026-12-17:** phases 2–4 were implemented together in a single pass because the owner explicitly reviewed the Phase 1 prototype and then explicitly asked to proceed straight to building the application, not because the one-at-a-time rule was relaxed generally — phase 5 onward still follow it by default.

