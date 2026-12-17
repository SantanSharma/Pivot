# 07 — Coding standards

**Confirmed against the real scaffold (2026-12-17):** Angular 22's CLI now generates files *without* a `.component` suffix (`dashboard.ts`/`dashboard.html`/`dashboard.css`, class `Dashboard`) and without an explicit `standalone: true` (standalone is the default); unit tests run on **Vitest** via `@angular/build:unit-test`, not Karma/Jasmine — use `vi.fn()` not `jasmine.createSpy()`, and `.toBe(true)`/`.toBe(false)` work everywhere, but Jasmine-only matchers like `.toBeTrue()` do not.

## Naming

- Files: Angular 22 CLI default kebab-case, no `.component` suffix (e.g. `quick-add-drawer.ts`, not `quick-add-drawer.component.ts`).
- Routes: kebab-case (`/applications`, not `/Applications`).
- TypeScript: camelCase variables/functions, PascalCase classes/types/interfaces, UPPER_SNAKE_CASE for true constants/injection tokens (`SSO_AUTH_CONFIG`).
- Database: snake_case tables/columns, UTC `timestamptz` for instants, `date` for calendar-only values (`applied_on`). Not yet applicable — no real Supabase schema deployed (see 12-PROGRESS.md); `core/data/*.store.ts` field names already follow this convention in camelCase-for-TS / intended snake_case-for-SQL pairing.

## Structure and patterns

- Standalone components only; signals/`computed` for UI state; typed reactive forms where forms get non-trivial (simple two-field forms use plain `[(ngModel)]`, per `FormsModule` already in use in `quick-add-drawer`/`tasks`/`reflection`); lazy-loaded feature routes for every MVP page (confirmed in `app.routes.ts`).
- One signal-based store per feature area (`core/data/applications.store.ts`, `tasks.store.ts`, `reflections.store.ts`) standing in for Supabase until a project is connected; components only ever talk to the store, never to a data client directly — this makes the future Supabase swap a change in one file per store, not a template rewrite.
- Reuse `core/auth/` verbatim from `Sanrachna.ai-FE/Ours` (file-for-file where not Pivot-specific) rather than re-deriving SSO logic — see README §6.1 and §10.1. **Done** — see `src/app/core/auth/`.
- No `any`, no `@ts-ignore`, no non-null assertions without a one-line comment explaining why it's safe.
- Shared primitives built so far: `Icon`, `QuickAddDrawer`, `EchoWidget` (+ `EchoWidgetService`). Build the rest (Button, ConfirmDialog, Toast, etc.) only when a second real usage justifies them — see 03-UI-UX-SPEC.md for the full target list.
- Tailwind utility classes + CSS variable tokens (from `design/tokens.md`, now also in `src/styles.css`'s `:root`); the reusable component classes (`.card`, `.chip`, `.status`, `.drawer`, `.echo-*`, etc.) live in the global stylesheet since they're shared across the shell and every feature page, not duplicated per component.
- `lucide-angular` is **not installed** — its latest release only supports Angular up to v21 (confirmed via `npm install`, which fails with an `ERESOLVE` peer-dependency error on Angular 22). `shared/icon/icon.ts` inlines the same Lucide SVG path data locally instead; see 11-DECISIONS.md. Revisit once `lucide-angular` publishes Angular 22 support.

## Validation and error handling

- Client-side validation mirrors but never replaces server-side checks (RLS/RPC always re-validates ownership and business rules) — applies once Supabase is connected; today the in-memory stores enforce the equivalent invariants (unique serials, append-only history) directly.
- Every external call normalizes errors into a small set of UI-facing categories (not-found, unauthorized, validation, conflict, network, unknown); never surface a raw Postgres/Supabase error string to the user.
- Mutations carry an idempotency key on retry so a flaky network can't create duplicate applications/status events. Not yet needed against the in-memory store (no network involved); revisit when Supabase RPCs replace it.

## Example: SSO config shape (implemented, from `Ours`, adapt values only)

```ts
// core/auth/auth.config.ts (ported, storage keys changed)
export const DEFAULT_SSO_AUTH_CONFIG: Partial<SsoAuthConfig> = {
  enableVisibilityValidation: true,
  enableDebugLogging: false,
  loginPath: '/login',
  logoutPath: '/logout',
};

// app.config.ts
{
  provide: SSO_AUTH_CONFIG,
  useValue: {
    loginTerminalUrl: environment.loginTerminalUrl,
    currentAppUrl: environment.currentAppUrl,
    tokenStorageKey: 'pivot_auth_token',
    userStorageKey: 'pivot_auth_user',
  },
}
```

## Comments

Explain non-obvious *why* (e.g. "history rows are append-only so as-of metrics stay correct"), not restating *what* the code already says.
