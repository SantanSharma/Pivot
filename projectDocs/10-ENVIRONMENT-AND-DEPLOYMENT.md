# 10 — Environment and deployment

The commands below are now **verified working** (2026-12-17): `npm install`, `ng build`, `ng test` and `ng serve --port 4207` all run successfully against the real app under the repo root. Supabase itself is still not connected — see [12-PROGRESS.md](./12-PROGRESS.md).

## Local development

| App | URL |
|---|---|
| Pivot (this app) | `http://localhost:4207` |
| LoginTerminal (SSO issuer, for local testing) | `http://localhost:4200` |
| Supabase | Not connected yet; `core/data/*.store.ts` in-memory signal stores stand in until a project exists (owner's Phase 0 answer: local CLI first) |

```powershell
cd Sanrachna.ai-FE/Pivot
npm install
ng serve --port 4207   # verified: app loads, SSO redirect fires correctly with no LoginTerminal running
ng build                # verified: clean production build
ng test --watch=false   # verified: 34/34 tests pass (Vitest — Angular 22's new default test runner, not Karma/Jasmine)
```

To exercise the app without a running LoginTerminal, craft a test SSO URL the same way `initializeAuth()` expects it:

```powershell
node -e "
const header = Buffer.from(JSON.stringify({alg:'none',typ:'JWT'})).toString('base64url');
const exp = Math.floor(Date.now()/1000) + 3600;
const payload = Buffer.from(JSON.stringify({sub:'7', name:'Jordan Patel', email:'jordan@example.test', role:'user', exp})).toString('base64url');
const token = header + '.' + payload + '.sig';
const user = encodeURIComponent(JSON.stringify({id:7,name:'Jordan Patel',email:'jordan@example.test',role:'user'}));
console.log('http://localhost:4207/dashboard?token=' + token + '&user=' + user);
"
```

## Environment variables

Populated in `src/environments/environment.ts` (production) and `environment.development.ts` (dev) — **not** `NG_APP_*` process env vars, since this scaffold uses Angular's standard `fileReplacements` environment-file swap, not a `.env`-reading build step.

| Field | Where | Purpose | Current value |
|---|---|---|---|
| `loginTerminalUrl` | `environment.development.ts` / `environment.ts` | SSO issuer URL for the current environment | `http://localhost:4200` (dev) / `https://ltscan.netlify.app` (prod placeholder, matches `Ours`) |
| `currentAppUrl` | same | Pivot's own URL, used for SSO `returnUrl` | `http://localhost:4207` (dev) / `https://pivot-sanrachna.netlify.app` (prod placeholder — unconfirmed) |
| `supabaseUrl` / `supabaseAnonKey` | same | Public Supabase project URL/anon key (safe to expose — RLS is the real boundary) | Empty — no project connected yet |
| Edge Function secrets (Phase 6+) | Supabase project secrets via official CLI/dashboard, never in Angular bundle | AI provider API keys | N/A yet |

## Production (proposed, confirm exact subdomain before Phase 8)

- Static SPA on Netlify, placeholder subdomain `pivot-sanrachna.netlify.app`.
- History-fallback redirect rule (`/* /index.html 200`) like the other Sanrachna.Ai Angular apps.
- Dedicated Supabase cloud project (owner connects URL/key through an approved secure process, not chat).
- Pivot registered as a launchable app inside LoginTerminal's Applications list/admin so it appears in the user's app picker.

## Migrations

Versioned SQL migrations under `supabase/migrations/`, committed to Git, applied with `supabase db push`/CLI migration commands once the real project exists. Immutable after being applied to any shared environment — corrections are new migrations, never edits to an already-applied one. No `supabase/` directory exists yet — this is Phase 6 work.
