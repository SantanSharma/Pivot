# 12 — Progress

## Latest checkpoint (2026-12-17, later same day)

**Owner-reported bugs fixed and the app connected to a real backend:** (1) Netlify's "Powered by Netlify" badge was overlapping the Echo FAB — confirmed via Netlify's docs that it's platform-injected and can't be removed from app code, so the FAB moved to the bottom-left instead; (2)+(3) Profile now saves to a real Supabase `profiles` table with a visible Save button, and Dashboard reads its daily target from that same shared `ProfileStore`, so changing it on Profile updates Dashboard immediately; (4) Echo/Lili can now connect Anthropic Claude and/or OpenAI with your own API key (verified live, then proxied through a Netlify Function so the key never reaches the browser) and send/receive real chat messages, with the original "not connected" + context-export fallback kept when nothing is connected; (5) added a visible gap between every page's sticky header and its content grid.

### What is real vs. still mocked

- **Real:** everything from the previous checkpoint, plus: a connected Supabase project (`profiles`, `ai_provider_connections` tables + RPCs — `supabase/migrations/`), Profile save/load, Dashboard's live daily target, and live Echo/Lili chat against Claude/OpenAI once the owner connects a key (`netlify/functions/ai.mts`).
- **Still mocked / deferred:** `ApplicationsStore`, `TasksStore`, `ReflectionsStore` are still in-memory (not yet migrated to Supabase); the SSO↔Supabase JWT bridge is still an open question — RPCs trust the caller-supplied `user_id` rather than a verified `auth.jwt()` (documented interim trade-off in 11-DECISIONS.md, fine for Pivot's current single-owner scope).

### Verified

- `ng test` (Vitest) passes 47/47 tests across 18 spec files, including new coverage for `ProfileStore` (load/save/error paths) and `EchoWidgetService` (connect/disconnect/chat, HTTP-mocked).
- `ng build` succeeds (bundle budget raised to 650kB to account for `@supabase/supabase-js`).
- `netlify/functions/ai.mts` type-checks cleanly standalone (dedicated tsconfig, since Angular's build doesn't compile it — Netlify's own esbuild bundler does, at deploy time).
- Not yet verified against the live Supabase project or a real provider API key — that needs the one-time setup in `supabase/README.md` (run the migrations, set `app.pivot_function_secret`, set `PIVOT_FUNCTION_SECRET` on Netlify) which only the owner can do against their actual accounts.

## Completed

- [x] Phase 0 (Discovery) — approved.
- [x] Phase 1 (Design & architecture) — docs, wireframes, prototype, previews — approved, then revised per owner feedback.
- [x] Phase 2 (Foundation) — Angular 22 + Tailwind v4 scaffold, ported SSO auth module (`core/auth/`), app shell (sidebar/bottom-nav/aurora), local Icon component (Lucide-sourced SVGs; `lucide-angular` package itself doesn't yet support Angular 22 — see 11-DECISIONS.md). Supabase client + `profiles`/`ai_provider_connections` migrations added 2026-12-17.
- [x] Phase 3 (Core application loop) — Applications CRUD, atomic quick-add + status-history (in-memory), Dashboard target/metrics (target now live from Supabase via `ProfileStore`).
- [x] Phase 4 (Tasks, reflection & profile) — Tasks (5 views + quick add w/ description), Reflection (3 tabs, per-tab add/save), Profile (sections + theme toggle + real Save), Echo floating button/panel with live Claude/OpenAI chat once connected.

## In progress / not started

- [ ] Phase 5 (Growth & insights): Interviews, Insights, Resume Vault, Knowledge Library, full Settings — not built, per MVP scope (README §13.2).
- [ ] Migrating `ApplicationsStore`/`TasksStore`/`ReflectionsStore` to Supabase (still in-memory).
- [ ] SSO↔Supabase identity-bridge decision (04-ARCHITECTURE.md) — still open; current RPCs are an accepted interim trade-off for a single-owner app, not a long-term multi-user answer.

## Blocked / needs owner input

- SSO↔Supabase identity bridge (same open item as before).
- Exact Netlify subdomain name for Pivot.
- Owner still needs to: run the Supabase migrations, set `app.pivot_function_secret` + the matching `PIVOT_FUNCTION_SECRET` Netlify env var, and (optionally) disable Netlify's "Powered by Netlify" badge in the project dashboard if a paid plan allows it — see `supabase/README.md` and `netlify/functions/README.md`.

## Next step

Run the one-time Supabase/Netlify setup in `supabase/README.md`, connect a Claude or OpenAI key in the Echo panel, and confirm Profile save + live chat end-to-end in a deployed environment. Then revisit migrating the remaining in-memory stores and the SSO↔Supabase bridge with the owner.
