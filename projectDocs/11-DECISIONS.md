# 11 — Decisions log

| Date | Decision | Rationale | Owner approval |
|---|---|---|---|
| 2026-12-16 | Reuse Sanrachna SSO (LoginTerminal) exactly per the `Ours` pattern; no local login/register/reset UI in Pivot | Centralized identity already exists across Sanrachna.Ai apps | User, in PIVOT_README.md update request |
| 2026-12-16 | MVP page set = Dashboard, Applications, Reflection, Tasks, Profile; Echo is a global floating button/panel, not a nav page | Explicit user instruction | User |
| 2026-12-16 | UI must be mobile- and desktop-first equally, with tasteful motion/micro-interactions respecting `prefers-reduced-motion` | Explicit user instruction | User |
| 2026-12-16 | Phase 0 approved: proceed to Phase 1 design/architecture docs | Owner confirmed via structured Phase 0 question set | User |
| 2026-12-16 | Supabase: use local Supabase CLI stack for now; connect a real dedicated project later | Owner has no project ready yet; avoids touching an unspecified real project | User |
| 2026-12-16 | Pivot local dev port: `4207` | Ports 4200–4206 already used by sibling Sanrachna.Ai apps | User |
| 2026-12-16 | LoginTerminal local dev URL for SSO testing: `http://localhost:4200` | Matches existing port map | User |
| 2026-12-16 | Production hosting: Netlify, exact subdomain TBD (placeholder `pivot-sanrachna.netlify.app`) | Matches sibling apps' hosting pattern | User |
| 2026-12-16 | Default theme: system preference (light/dark) | Matches README §5.1/§15 recommendation | User |
| 2026-12-17 | Owner reviewed Phase 1 prototype, requested UI fixes, then explicitly approved proceeding straight to building the real application (Phases 2–4) | Explicit user instruction | User |
| 2026-12-17 | `lucide-angular` not installed — its latest release only supports Angular up to v21; built a small local `Icon` component (`shared/icon/`) using the same Lucide-sourced SVG path data instead of force-installing an incompatible peer dependency | Avoids `npm install --force`, per README §10.1/§9.1 discipline | Agent, technical necessity |
| 2026-12-17 | Testing uses Vitest (Angular 22's new default `@angular/build:unit-test` builder), not Karma/Jasmine | Angular 22 CLI default; no reason to override it | Agent, technical necessity |
| 2026-12-17 | `ApplicationsStore`/`TasksStore`/`ReflectionsStore` are in-memory signal stores (not Supabase) for now, shaped to match the planned schema (05-DATABASE-AND-RLS.md) | No real Supabase project connected yet (see open items); keeps the UI fully functional and demoable without blocking on that decision | Agent, per already-approved architecture |

Open, not yet decided — see [14-OPEN-QUESTIONS.md](./14-OPEN-QUESTIONS.md).
