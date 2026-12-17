# 13 — Tasks

Stable IDs map to [08-TEST-PLAN.md](./08-TEST-PLAN.md) requirement IDs where applicable. Phases 2–4 below are now implemented (2026-12-17, owner-approved exception to one-phase-at-a-time — see 09-ROADMAP.md); ✅ = done against the in-memory store, ⏸ = intentionally deferred until a real Supabase project exists.

## Phase 2 — Foundation

| ID | Task | Depends on | Acceptance | Status |
|---|---|---|---|---|
| FOUND-01 | Scaffold Angular 22 app, Tailwind v4 setup, base routing | — | `ng serve` runs, Tailwind classes render | ✅ Done |
| FOUND-02 | Port `core/auth/` (`auth.config.ts`, `sso-auth.service.ts`) from `Ours`, adapt storage keys/URLs | FOUND-01 | AUTH-01..04 pass against local LoginTerminal | ✅ Done — unit-tested; manually verified against a crafted token URL (no LoginTerminal instance needed for this check) |
| FOUND-03 | App shell: layout, MVP nav (sidebar + bottom nav), Echo FAB placeholder | FOUND-01 | RESP-01 passes on shell alone | ✅ Done |
| FOUND-04 | Supabase client setup (local CLI project), typed client codegen pipeline | — | Client connects to local Supabase | ⏸ Deferred — in-memory `core/data/*.store.ts` stores stand in (see 12-PROGRESS.md) |
| FOUND-05 | Decide + implement SSO↔Supabase identity bridge (approach 1 or 2, 04-ARCHITECTURE.md) | FOUND-02, FOUND-04 | A verified SSO token can read/write a test row scoped to that user only | ⏸ Deferred — needs FOUND-04 first |
| FOUND-06 | Base migrations for MVP tables (05-DATABASE-AND-RLS.md) + RLS policies | FOUND-05 | RLS-01 passes with two seeded users | ⏸ Deferred — needs FOUND-05 first |

## Phase 3 — Core application loop

| ID | Task | Depends on | Acceptance | Status |
|---|---|---|---|---|
| APP-RPC-01 | Serial-number + atomic create (in-memory `ApplicationsStore.quickAdd`) | FOUND-01 | APP-01, APP-02 pass | ✅ Done (in-memory); becomes a real Supabase RPC once FOUND-06 lands |
| APP-RPC-02 | Status-change + history (`ApplicationsStore.changeStatus`, append-only) | APP-RPC-01 | APP-03 passes | ✅ Done (in-memory) |
| APP-UI-01 | Quick Add drawer/sheet (`shared/quick-add-drawer/`) | APP-RPC-01 | APP-04 passes | ✅ Done |
| APP-UI-02 | Applications list (table, search) | APP-RPC-01 | — | ✅ Done — board view/column settings/CSV deferred (not MVP) |
| APP-UI-03 | Inline detail drawer (timeline, status change, Ask Echo) | APP-RPC-02 | — | ✅ Done — "Add follow-up"/"Add reflection" cross-links are UI-only placeholders pending Tasks/Reflection linking |
| DASH-01 | Dashboard: progress, summary cards, recent list | APP-UI-02 | MET-01, MET-02 pass | ✅ Done — target is a fixed constant for now, not yet user-editable (Settings is Phase 5) |

## Phase 4 — Tasks, reflection & profile

| ID | Task | Depends on | Acceptance | Status |
|---|---|---|---|---|
| TASK-UI-01 | Tasks views (Today/Upcoming/Overdue/All/Completed) + quick add incl. description | FOUND-01 | TASK-01 passes | ✅ Done |
| REFLECT-UI-01 | Reflection journal + weekly review + strategy/goals, per-tab add/save | FOUND-01 | REFLECT-01 passes | ✅ Done |
| PROFILE-UI-01 | Profile sections (basics, career, skills, goals, preferences, appearance) | FOUND-01 | — | ✅ Done — fields are local component state, not yet persisted to a `profiles` table |
| ECHO-SHELL-01 | Echo FAB + panel shell, context-export affordance, prefilled-prompt API (`EchoWidgetService`) | FOUND-03 | ECHO-01, ECHO-02, ECHO-03 pass | ✅ Done |

## Later phases

Interviews/Insights/Resume Vault/Library/full Settings (Phase 5), live Echo provider (Phase 6), AI actions (Phase 7), hardening (Phase 8) — not detailed yet; break down at the start of each phase per README §14.
