# 02 — Requirements and flows (MVP)

## Route permissions

| Route | Guard | Notes |
|---|---|---|
| `/dashboard`, `/applications`, `/reflection`, `/tasks`, `/profile` | `ssoAuthGuard` (functional guard calling `SsoAuthService.isAuthenticated()`) | Redirect to LoginTerminal if no valid token; preserve `returnUrl`. |
| `**` (wildcard) | none | Redirect to `/dashboard` (which then redirects to SSO if unauthenticated). |

There is no `/auth`, `/login` or `/register` route — see README §6.1. The app shell itself shows the "redirecting" state while `initializeAuth()` resolves.

## Core user flows

### Flow A — First arrival from LoginTerminal
1. User clicks Pivot in the LoginTerminal app picker.
2. LoginTerminal redirects to `https://<pivot-url>/dashboard?token=...&user=...`.
3. `AppComponent.ngOnInit()` calls `ssoAuth.initializeAuth()`: decodes JWT, validates expiry, stores `pivot_auth_token`/`pivot_auth_user`, strips query params via `history.replaceState`.
4. If the user has no `profiles` row yet, Dashboard/Profile show the first-use empty state (inline onboarding prompts: name pre-filled from SSO claims, timezone, optional daily target) instead of a separate wizard route.
5. Dashboard renders.

**Edge cases:** malformed/expired token in URL → treat as invalid → redirect to LoginTerminal login with `returnUrl` back to Pivot (not to the token URL, to avoid loops). Missing `user` param → derive a minimal `UserInfo` from JWT claims (`sub`, `name`, `email`) as `Ours` does.

### Flow B — Returning user with a valid stored session
1. Direct navigation or deep link to any MVP route.
2. `initializeAuth()` finds a valid token in storage (no URL params) → renders immediately, no redirect.
3. On tab focus/visibility change, `validateAndRefresh()` re-checks expiry; if expired, redirects to LoginTerminal silently.

### Flow C — Quick Add an application
1. From Dashboard "+ Application" or Applications page, open the Quick Add drawer (desktop) / bottom sheet (mobile).
2. Required: company name. Optional fields per README §6.3 behind "More details".
3. On Save: client validates required fields + URL formats; server-side RPC creates the `applications` row and the first `application_status_history` row (`Applied`) atomically; serial number assigned by a per-user sequence, not computed client-side.
4. Possible duplicate (same company+role, or exact job URL) within the user's own applications → warn, let user confirm or edit instead of silently blocking.
5. On success: drawer closes (or "Save & Add Another" resets it), new row appears in the list without a full page reload, Dashboard's today count updates next visit.
6. On failure: drawer stays open with the entered data intact, error is actionable, retry reuses the same idempotency key so a flaky network can't create duplicates.

### Flow D — Change an application's status
1. From the Applications list inline dropdown or the detail drawer's "Change Status" control.
2. Choose target status (active, custom or built-in); optional note/time; optionally spawn a linked Task (e.g. follow-up).
3. Server validates: effective time not before `applied_on` and not in the future; inserts a new `application_status_history` row and updates `applications.current_status_id` atomically.
4. Timeline and current status both update in the UI; no row is ever overwritten in place.

### Flow E — Reflection journal / weekly review
1. From `/reflection`, "+ Entry" opens a form: title, date, content, optional mood/confidence, tags, optional linked application.
2. Weekly review template pulls read-only stats from the canonical Dashboard/metrics source (never a second manual calculation).
3. A reflection can be converted into a Task via an explicit "Create task" action — never automatically.

### Flow F — Task lifecycle
1. Quick add (title required) from `/tasks` or from a contextual "Add follow-up"/"Add prep task" action elsewhere.
2. Toggle complete/reopen; edit due date/priority; archive/delete.
3. Overdue/Today/Upcoming buckets are computed from the user's configured IANA timezone, re-evaluated on each load (not cached stale).

### Flow G — Open Echo from any page
1. Tap/click the floating button (bottom-right, every page).
2. Panel opens (slide-over on desktop, bottom sheet on mobile) over the current page; current route does not change.
3. Until a provider is connected (post-MVP): the panel shows a clear "no AI provider connected yet" state and offers the manual context-export action (generates a copyable markdown snapshot of selected, opted-in data for pasting into an external AI chat).
4. Closing the panel (✕, `Esc`, or tapping outside on desktop) returns focus to the floating button; panel state (open/closed, any draft text) persists across route navigation within the session.

### Flow H — Logout
1. User action in Profile/account menu → `ssoAuth.logout()`.
2. Clears `pivot_auth_token`/`pivot_auth_user` from localStorage.
3. Redirects to `${loginTerminalUrl}/logout?ssoLogout=true&returnUrl=<loginTerminalUrl>/login`.

## Cross-cutting edge cases

- **Timezone boundaries:** "today" for daily target/task buckets always uses the profile's configured IANA timezone; never `new Date()` in browser-local-without-timezone-awareness or server UTC date truncation.
- **Concurrent tabs:** two tabs both valid → both work; one tab's token expires → that tab redirects on next focus, the other keeps working until its own check runs.
- **Archived applications:** remain visible in history/metrics (flagged archived), excluded from active counts, restorable.
- **Empty states:** every MVP page has a distinct first-use empty state (no applications yet, no tasks yet, etc.) with a clear next action — never a blank page or raw "0" with no explanation.
- **Network failure on mutate:** optimistic UI only for safe/reversible actions; failed mutations roll back and surface a retry, never a silent phantom success.
