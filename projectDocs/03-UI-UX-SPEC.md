# 03 — UI/UX spec (MVP)

Visual direction, motion and responsive rules: `PIVOT_README.md` §5. This file is the screen-by-screen control inventory. See [design/wireframes/](./design/wireframes/) for annotated layouts and [design/prototype/](./design/prototype/) for the clickable local prototype.

## Shared chrome

- **Desktop (≥1024px):** collapsible left sidebar (Dashboard, Applications, Reflection, Tasks, Profile), top header with global "+ Application" and account control. Echo FAB fixed bottom-right, 24px inset, above all content (z-index above drawers/panels except its own panel).
- **Tablet/narrow desktop (768–1023px):** sidebar collapses to icon rail, same nav.
- **Mobile (<768px):** sidebar replaced by a bottom nav bar with the same 5 items (icon + label, active state underline/fill); Echo FAB floats bottom-right, offset 16px above the bottom nav bar height + safe-area-inset-bottom.
- **Theme:** CSS variables for colour tokens; `system` default, manual light/dark toggle persisted per user (Profile → Appearance).
- **Motion:** 150–300ms ease-out for drawers/panels/route transitions; instant functional feedback (e.g. optimistic checkbox) always available even with `prefers-reduced-motion: reduce`, which disables the decorative slide/fade and swaps to opacity-only or no transition.

## Dashboard (`/dashboard`)

| Control | Behaviour |
|---|---|
| "Today" heading | Timezone-aware, shows configured IANA zone date, not UTC. |
| Edit Daily Target | Opens inline editor (popover/modal); writes `daily_target_history` row effective from today; never overwrites a past-effective target. |
| + Application | Opens Quick Add drawer/sheet (global). |
| Daily progress bar | `applications_today / target`; shows "Set a target" link state if no active target, never a fake 0%. |
| Summary cards (Total, Companies, Active, Responses/Interviews, Offers) | Each card is a button; click → Applications filtered to that cohort. |
| Activity chart | 7-day/30-day toggle; accessible data table fallback below/instead of chart for screen readers. |
| Action queue | Overdue/due-today Tasks; empty state "Nothing due — add a follow-up". |
| Recent applications | Last 5–10, inline status change, "View all" → Applications. |
| Empty state (no applications ever) | Explains Quick Add and target setup, no chart/zero-metrics clutter. |

## Applications (`/applications`)

- **Quick Add drawer:** Company* (required) → status `Applied`, applied date = today, auto serial. "More details" expands optional fields (role, source, URLs, description, salary, tags, priority, notes, follow-up date). Save & Close / Save & Add Another. Inline validation; duplicate warning is dismissible, not blocking.
- **List (desktop table / mobile cards):** serial, company, role, applied date, status (inline dropdown), source, last update, next follow-up. Search (debounced), multi-select filters with "Clear all" + result count, sort.
- **Row actions:** open detail drawer, edit, archive/restore, duplicate into new application, delete (confirm dialog, explains effect on history).
- **Detail drawer (MVP's stand-in for `/applications/:id`):** header (serial/company/role/status/applied date/tags), job details, status timeline (chronological, immutable), linked tasks, "Add follow-up"/"Add reflection"/"Ask Echo about this application" actions.
- **Pagination:** load-more or page control; never fetch the full history in one request.

## Reflection & Strategy (`/reflection`)

- Tabs: **Journal**, **Weekly Review**, **Strategy & Goals**.
- Journal: list (search/filter by tag/date/linked record) + entry editor (title, date, content, mood/confidence, tags, linked application).
- Weekly review: template pre-filled with canonical stats (read-only), free-text fields for what worked/bottlenecks/commitment.
- Strategy & Goals: goal list (target roles, cadence), strategy experiment cards (hypothesis → action → measure → outcome, state badge: Planned/Active/Completed/Paused).
- "Create task from this" action on any entry/experiment → opens Task quick add pre-filled, never auto-creates.

## Tasks (`/tasks`)

- View tabs: Today, Upcoming, Overdue, All, Completed.
- Quick add: title* required; category, priority, due date/time, linked record (optional) in an expandable section.
- List item: checkbox (toggle complete, optimistic with rollback), title, due badge (colour + icon, never colour-only), linked-record chip if any, overflow menu (edit/archive/delete).
- Empty state per tab (e.g. "Nothing overdue — good job" vs "No tasks yet").

## My Profile (`/profile`)

- Sections: Personal basics, Career summary, Skills, Career goals, Preferences for Echo, Appearance (theme toggle lives here for MVP).
- AI Memory section: visible but disabled/"Coming with Echo" until a provider is connected (README §6.10) — not hidden, not a broken control.
- First-use empty state doubles as the lightweight onboarding prompt (name/timezone/target) described in flow A.

## Echo floating assistant (every page)

- **Button:** circular, bottom-right, icon + subtle label on first visit only, small dot indicator only for a genuinely new assistant item awaiting review (never decorative).
- **Panel — desktop:** right-side slide-over, ~380–420px wide, header (title "Echo", close), body (chat history or "no provider connected" state + context-export action), input row (disabled with explanatory text until a provider exists).
- **Panel — mobile:** near-full-height bottom sheet, swipe-down or ✕ to close, same content stacked.
- **Keyboard/a11y:** reachable in tab order after page content, `Esc` closes, focus returns to the button, `aria-label="Open Echo, AI coach"`.

## Shared components (build once, reuse)

Button, Input, Select, Drawer/BottomSheet, StatusSelect, EmptyState, ErrorState, ConfirmDialog, DataTable/CardList (responsive pair), MetricCard, DateRangePicker (deferred until Insights), Toast, FloatingActionButton (Echo), ChatPanel shell.

## Accessibility checklist (every MVP screen)

- Semantic headings/landmarks; every interactive control has an accessible name.
- Visible focus ring on all interactive elements (not suppressed by default browser-reset CSS).
- Colour contrast meets WCAG AA for text and status indicators; status always paired with an icon/label, not colour alone.
- Async results (save success/failure, status change) announced via a live region, not only a toast that disappears.
- Forms: label-for association, inline error text tied via `aria-describedby`.
