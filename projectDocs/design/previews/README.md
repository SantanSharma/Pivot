# Prototype previews

Screenshots captured from [../prototype/](../prototype/) (Playwright, local HTTP server, no network access). Fictional data. This set reflects the revised prototype after owner feedback (real icon set, more motion, per-tab Reflection actions, Task description field, Echo icon, working "Prepare" button).

| File | What it shows |
|---|---|
| `dashboard-v2-desktop.png` | Dashboard at desktop width with real inline-SVG icons, the animated aurora background, and count-up metric cards. |
| `dashboard-fab-closeup3.png` | Close-up of the sidebar/cards showing icon rendering clearly. |
| `dashboard-prepare-fixed.png` | Dashboard "Prepare" button now opens Echo with a prefilled prompt ("Help me prepare for interview at Globex Corp") instead of doing nothing. |
| `reflection-journal-v2.png` | Reflection, Journal tab — top action button reads "+ Journal entry". |
| `reflection-weekly-v2.png` | Reflection, Weekly Review tab — now has its own "Save review" button and a "+ New week" action; top button relabels to "+ Weekly review". |
| `reflection-strategy-v2.png` | Reflection, Strategy & Goals tab — in-panel "+ Add goal / strategy" button; top button relabels to "+ Goal / strategy". |
| `reflection-strategy-drawer.png` | The shared entry drawer showing the Strategy-specific fields (Title, Hypothesis, Action, Success measure, State) when opened from that tab. |
| `tasks-drawer-description.png` | Task quick-add drawer with the previously-missing **Description** field now visible directly under Title. |
| `applications-mobile-v2.png` | Applications at 390×844 (mobile) — icon set, bottom nav, and the Echo floating button (waves icon, matching its name) offset above the nav bar. |

## What changed since the first review round

1. **More motion:** a slow-moving animated gradient ("aurora") behind every page, staggered card/row entrance animation, button/card ripple feedback, animated count-up on Dashboard metrics, and a breathing animation on Echo's idle orb — all in place of a literal video asset, and all disabled under `prefers-reduced-motion`.
2. **Real icons:** every emoji was replaced with inlined Lucide icons (free/open, ISC-licensed), rendered via the registry in `shared.js` so the prototype still works fully offline.
3. **Reflection add/save in every tab:** the top action button now relabels and retargets per active tab (Journal / Weekly Review / Strategy & Goals), the Weekly Review panel has its own inline **Save review** button, and Strategy & Goals has its own **+ Add goal / strategy** button.
4. **Task description field:** added directly under Title in the Task quick-add drawer (previously only hidden "more details" fields existed).
5. **Echo icon:** replaced the sparkle emoji with a **waves** icon (sound/echo ripple) on the floating button, panel header and empty state — a literal match for the name "Echo".
6. **Dashboard "Prepare" button:** now opens the Echo panel with a prefilled, labelled prompt instead of appearing to do nothing.

Re-generate by serving `../prototype/` over local HTTP (e.g. `python -m http.server`) and taking screenshots with any browser automation tool — `file://` URLs are blocked by some browser automation sandboxes, so a local server is required.

## Real application screenshots (post Phase 1 approval)

The owner reviewed this prototype, requested the fixes above, and then explicitly approved moving straight into building the real app. The following screenshots are from the **actual Angular 22 application** under [`../../../src/app`](../../../src/app) (`ng serve`), not the static prototype — proof the real app matches this design and that the underlying behaviour (not just the look) works:

| File | What it shows |
|---|---|
| `real-app-dashboard.png` | Real Dashboard, backed by `ApplicationsStore`/`TasksStore` signals — metrics, action queue and recent applications are computed from live in-memory data, not hardcoded HTML. |
| `real-app-echo-prepare.png` | Clicking "Prepare" in the real app calls `EchoWidgetService.askWithPrompt()`, opening Echo with the prefilled prompt. |
| `real-app-quick-add-result.png`, `real-app-applications-added.png` | Using the real Quick Add drawer creates a real `Application` via `ApplicationsStore.quickAdd()` — serial `#59` assigned, list and result count update immediately. |
| `real-app-detail-drawer.png`, `real-app-status-changed.png` | The real detail drawer's "Change status" appends a new (not overwritten) status-history entry — confirmed by two entries appearing in the timeline after one status change. |
| `real-app-profile-mobile-dark.png` | Real Profile page at a 390px mobile viewport with dark mode toggled on via the real `ThemeService`. |

See [12-PROGRESS.md](../../12-PROGRESS.md) for what phase this corresponds to and what is still mocked (no Supabase yet) versus real.


