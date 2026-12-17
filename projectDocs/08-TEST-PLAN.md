# 08 — Test plan

## Requirement ID → test mapping (MVP)

| ID | Requirement | Test type |
|---|---|---|
| AUTH-01 | Valid SSO token in URL → session established, URL cleaned | Unit (SsoAuthService) + E2E |
| AUTH-02 | Expired/missing token → redirect to LoginTerminal with correct `returnUrl` | Unit + E2E |
| AUTH-03 | Logout clears local storage and redirects to LoginTerminal logout | Unit |
| AUTH-04 | Tab focus revalidation redirects on expiry | Unit |
| APP-01 | Quick Add with only company name succeeds, gets unique serial | Integration |
| APP-02 | Concurrent quick-adds from the same user never collide on serial number | Integration (concurrency) |
| APP-03 | Status change always creates a history row; current status derived from it | Integration |
| APP-04 | Duplicate warning shown but not blocking | Unit (component) |
| MET-01 | Dashboard daily target % uses profile's IANA timezone, not UTC | Unit |
| MET-02 | "No target set" shown distinctly from 0% | Unit |
| TASK-01 | Overdue/Today/Upcoming buckets computed in user's timezone | Unit |
| REFLECT-01 | Weekly review stats match the canonical Dashboard numbers (single source) | Integration |
| ECHO-01 | Floating button present and functional on every MVP route | E2E |
| ECHO-02 | Panel state persists across route navigation within a session | E2E |
| ECHO-03 | Context export works with zero AI provider connected | Integration |
| RLS-01 | Two different SSO users cannot read/write each other's rows on any MVP table, via UI, RPC and direct API | Integration (two real users) |
| A11Y-01 | Every MVP screen: keyboard-only navigation reaches all controls; focus visible | Manual + automated (axe) |
| RESP-01 | Every MVP screen usable at 360px and at wide desktop without horizontal scroll or clipped controls | Manual + Playwright viewport tests |

## Strategy

- **Unit:** Angular component/service tests for validators, signals/computed derivations, timezone math, SSO token decode/expiry logic.
- **Integration:** Supabase SQL/RLS tests against a reproducible local/test database (two seeded SSO user ids), RPC atomicity (serial assignment, status+history).
- **E2E (Playwright):** the acceptance journey below, at both a mobile and a desktop viewport.
- **Manual:** accessibility pass per screen, visual review of motion/responsive behaviour against the prototype.

## MVP acceptance journey (subset of README §11.3, scoped to this release)

1. Arrive from a simulated LoginTerminal redirect with a valid token → land on Dashboard, no local login screen.
2. Add three applications via Quick Add → unique serials, correct today count, distinct companies count.
3. Change one application's status → timeline updates, Dashboard action queue reflects any created follow-up task.
4. Add a task, complete it, confirm Dashboard/Tasks update without a full reload.
5. Record a reflection entry and a weekly review; confirm weekly review stats match Dashboard.
6. Open Profile, edit career summary/skills/goals, confirm persistence after refresh.
7. Open Echo from three different pages; confirm the panel opens identically each time and state persists across navigation.
8. Archive an application; confirm it disappears from active views but historical counts stay correct; restore it.
9. Repeat steps 2–7 with a second SSO user/session; confirm zero cross-user visibility anywhere (UI, direct RPC calls, network tab).
10. Repeat the full journey at a 375px mobile viewport; check bottom nav, Echo FAB offset, drawer→bottom-sheet behaviour, and keyboard/error/loading states.

## Quality gate (per README §11.4)

Before a phase is marked done: exact command output for build/lint/unit/relevant integration/E2E subset, a visual pass at mobile+desktop, this checklist ticked, known limitations listed. No advancing with a known critical security/privacy defect.
