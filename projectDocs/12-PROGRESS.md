# 12 — Progress

## Latest checkpoint (2026-12-17)

**The owner reviewed the Phase 1 prototype, requested UI fixes (more motion, real icons, per-tab Reflection save/add, Task description field, Echo icon, working Dashboard "Prepare" button), and then explicitly approved building the real application.** Phases 2–4 of README §14 have now been implemented (ahead of their originally-planned one-at-a-time sequencing, per explicit owner direction) against the MVP scope in §13.1.

### What is real vs. still mocked

- **Real:** Angular 22 app at the repo root (`src/app/`), Tailwind v4, the full MVP page set (Dashboard, Applications, Reflection, Tasks, Profile), the ported `SsoAuthService`/SSO bootstrap flow, the global Echo floating button/panel, routing with lazy-loaded feature routes, dark/light theme, and a full unit test suite (34 tests, all passing).
- **Still mocked (by design, documented decision — see 11-DECISIONS.md):** no Supabase project connected yet; `ApplicationsStore`, `TasksStore`, `ReflectionsStore` are in-memory signal stores shaped exactly like the planned Supabase schema (05-DATABASE-AND-RLS.md) so swapping in real Supabase-backed repositories later is a drop-in change, not a rewrite. Echo has no live AI provider (by design — Phase 6).

### Verified

- `ng build` succeeds with no errors.
- `ng test` (Vitest, Angular 22's new default — not Karma/Jasmine) passes 34/34 tests across 16 spec files.
- `ng serve` manually verified in a real browser: SSO redirect to a (deliberately offline) LoginTerminal when no token is present; a crafted token+user URL completes the handoff exactly like `Ours`' pattern; Quick Add creates a real application with an incrementing serial and an initial `Applied` history event; changing status appends a second timeline entry without discarding the first; Dashboard's "Prepare" opens Echo with a prefilled prompt; Reflection's top action button relabels per active tab; Tasks' quick-add shows the Description field; dark mode and a 390px mobile viewport both render correctly with the real icon set. Screenshots in `design/previews/` (the `real-app-*.png` files).

## Completed

- [x] Phase 0 (Discovery) — approved.
- [x] Phase 1 (Design & architecture) — docs, wireframes, prototype, previews — approved, then revised per owner feedback.
- [x] Phase 2 (Foundation) — Angular 22 + Tailwind v4 scaffold, ported SSO auth module (`core/auth/`), app shell (sidebar/bottom-nav/aurora), local Icon component (Lucide-sourced SVGs; `lucide-angular` package itself doesn't yet support Angular 22 — see 11-DECISIONS.md).
- [x] Phase 3 (Core application loop) — Applications CRUD, atomic quick-add + status-history (in-memory), Dashboard target/metrics.
- [x] Phase 4 (Tasks, reflection & profile) — Tasks (5 views + quick add w/ description), Reflection (3 tabs, per-tab add/save), Profile (sections + theme toggle), Echo floating button/panel shell with `askWithPrompt()`.

## In progress / not started

- [ ] Phase 5 (Growth & insights): Interviews, Insights, Resume Vault, Knowledge Library, full Settings — not built, per MVP scope (README §13.2).
- [ ] Phase 6 (AI read-only): no real Supabase project, no real AI provider connection yet.
- [ ] Real Supabase project connection and the SSO↔Supabase identity-bridge decision (04-ARCHITECTURE.md) — still open; the in-memory stores are a faithful stand-in, not a replacement for this work.

## Blocked / needs owner input

- SSO↔Supabase identity bridge (same open item as before — needs a real Supabase project to test against).
- Exact Netlify subdomain name for Pivot.
- Whether to wait for `lucide-angular` to support Angular 22, or keep the small local `Icon` component long-term.

## Next step

Connect a real (or local-CLI) Supabase project and swap the in-memory stores (`core/data/*.store.ts`) for Supabase-backed repositories behind the same public API, so the feature components above do not need to change. Then revisit Phase 5 scope with the owner.
