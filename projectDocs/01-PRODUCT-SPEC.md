# 01 — Product spec

Full detail: `PIVOT_README.md` sections 2, 3, 13. This file states what is **approved to build right now**.

## Goal

A private, personal career workspace that makes daily job-search activity visible and actionable, signed in through the existing Sanrachna SSO, with an AI coach ("Echo") reachable from everywhere once a provider is connected.

## In scope — MVP (first usable release)

Exactly the five pages and the Echo entry point defined in README §13.1 and §4.1:

- **Sign-in**: Sanrachna SSO handoff (LoginTerminal), no local auth UI.
- **Dashboard** (`/dashboard`): today's target, action queue, recent applications, summary cards.
- **Applications** (`/applications`): quick add, list/search/filter, inline detail+timeline drawer, archive.
- **Reflection & Strategy** (`/reflection`): journal, weekly review, goals/strategy experiments.
- **Tasks** (`/tasks`): follow-ups, prep, personal work, Today/Upcoming/Overdue/All/Completed views.
- **My Profile** (`/profile`): career facts, skills, goals, preferences (no AI Memory yet).
- **Echo** floating button + chat panel on every page: UI shell + manual context-export only, no live model responses yet.
- Inline essentials only for configuration: daily target editor on Dashboard, theme toggle on Profile.
- Mobile and desktop as equally first-class, responsive, accessible, with tasteful motion (README §5.1).

## Explicitly out of scope for MVP (do not build without a new approval)

Interviews, Insights, Knowledge Library, Resume Vault, full Settings page, `/onboarding` wizard, `/applications/:id` dedicated page, live Echo model responses, AI Memory, CSV import/export, board view, recurring tasks, PWA, calendar integration, any second auth method, any native mobile app.

## Acceptance requirements (what "done" means for MVP)

1. A user authenticated via Sanrachna SSO lands on Dashboard with no local sign-in screen.
2. A job application can be added in under 20 seconds with just a company name, gets a stable per-user serial number, and appears immediately on Dashboard and Applications.
3. Changing an application's status always creates an immutable timeline event; current status is derived from that history.
4. Daily target progress on Dashboard matches the user's configured IANA timezone, not browser UTC.
5. Tasks, Reflection entries and Profile data persist, are private to the owning SSO user, and are editable/deletable.
6. The Echo floating button appears on every authenticated page (including Dashboard/Applications/Reflection/Tasks/Profile), opens a chat-shaped panel, and — until a provider is connected — offers the manual context-export fallback without errors.
7. A second SSO user cannot read, modify or delete the first user's rows via the UI, direct API/RPC calls, or Storage.
8. The UI works and looks intentional at a narrow mobile width and a wide desktop width, with motion that respects `prefers-reduced-motion`.

## Non-goals (ever, unless the owner explicitly revisits this)

Team/collaboration features, billing, admin dashboards, automatic job-board scraping/bulk auto-apply, recruiter messaging automation, a second standalone login system, AI actions without explicit per-action user approval.
