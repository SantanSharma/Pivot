# 04 — Architecture

## Layers

```
Angular SPA (standalone components, signals)
    │
    ├── core/auth/   — SsoAuthService + SSO_AUTH_CONFIG (ported from Ours; see 07-CODING-STANDARDS.md)
    ├── core/data/    — Supabase client, typed repositories, RPC wrappers
    ├── layout/       — App shell, MVP nav (sidebar/bottom-nav), Echo FAB + panel (outside <router-outlet>)
    ├── shared/       — Reusable UI primitives, validators, pipes
    └── features/
        ├── dashboard/ applications/ reflection/ tasks/ profile/   (MVP, lazy routes)
        └── echo/       (global widget logic, not a routed feature)
```

Data flow: UI event → feature facade/service (validation, orchestration) → typed repository/Supabase RPC → PostgreSQL RLS + constraints → typed result → feature signal state → UI. No parallel/competing stores for the same server data.

## Identity and request flow (MVP)

```
LoginTerminal (issuer)
    │  redirect with ?token=<JWT>&user=<json>
    ▼
Pivot Angular SPA
    │  SsoAuthService.initializeAuth() — decode, validate exp, store, strip URL
    │
    ├── Supabase Data API / RPC ── PostgreSQL + RLS, scoped to the SSO user's `sub`
    └── Supabase Storage (deferred to Resume Vault phase)

Echo (deferred to Phase 6): Angular SPA → Supabase Edge Function (validates the same SSO JWT)
    → provider adapter (Claude/OpenAI/etc.) → normalized reply/proposal → Angular
```

The identity bridge between the Sanrachna SSO JWT and Supabase RLS is **not yet finalized** — see §"SSO ↔ Supabase identity bridge" below and [14-OPEN-QUESTIONS.md](./14-OPEN-QUESTIONS.md). Nothing in Phase 2 should hard-code an assumption here without confirming current Supabase capability.

## SSO ↔ Supabase identity bridge

Two candidate approaches (README §7.1); pick one in Phase 2 after verifying current Supabase docs:

1. **Supabase third-party/custom JWT auth (preferred if available):** configure Supabase to trust the Sanrachna.Ai backend's JWT signing key/JWKS directly, so `auth.uid()`/`auth.jwt()` resolve to the SSO `sub` natively. RLS policies then read exactly like a normal Supabase app (`auth.uid() = user_id`).
2. **Trusted Edge Function mediation (fallback):** every Supabase read/write goes through an Edge Function that independently verifies the SSO JWT (signature/expiry, and/or calls the Sanrachna.Ai backend's `/api/Auth/validate-token`), then acts using a service-role client scoped explicitly to that verified user id. RLS alone can't be trusted in this mode — the Edge Function must also enforce ownership per request.

**Recommendation for Phase 2 kickoff:** prototype approach 1 first (lower latency, fewer moving parts, closer to Supabase's documented patterns); fall back to approach 2 only if third-party JWT verification cannot be made to work with the Sanrachna.Ai backend's token format.

## Stack and versions

See README §9.1 for the full table. Pin exact versions in `package-lock.json` once Phase 2 scaffolds the app; verify against https://angular.dev/reference/releases at that time (Angular 22.x was current as of this writing, December 2026).

## Deployment topology (proposed, confirm in Phase 2)

- **Frontend:** static Angular build on Netlify, a new subdomain (owner to confirm exact name; placeholder `pivot-sanrachna.netlify.app`), SPA history-fallback configured.
- **Local dev:** `http://localhost:4207` (next free port after the existing Sanrachna.Ai apps), LoginTerminal at `http://localhost:4200` for local SSO testing.
- **Backend:** Supabase cloud project dedicated to Pivot (owner connects project URL + publishable key through a secure channel — never pasted into chat/README); local Supabase CLI stack for day-to-day development until that project exists (per owner's Phase 0 answer).
- **No separate Node/.NET backend** for CRUD; Supabase Edge Functions only enter the picture with Echo (Phase 6+).

## Performance/reliability notes carried from the README (§9.3)

Route-level lazy loading per MVP feature; select only needed columns; debounce search; cancel stale requests; skeleton loading states; optimistic UI only for safe/reversible actions with rollback; connectivity required for MVP (no offline-write guarantee yet) with a clear offline banner.
