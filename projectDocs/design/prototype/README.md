# Pivot — Phase 1 local design prototype

Fictional data, local HTML/CSS/JS only — **not** the production app and not connected to any real service. Demonstrates layout, motion, responsive behaviour and the Echo floating assistant pattern described in `PIVOT_README.md` and the sibling `projectDocs/` files.

## How to view

Open any page directly in a browser — no build step, no server required:

- [dashboard.html](./dashboard.html) — Dashboard
- [applications.html](./applications.html) — Applications (quick add + detail drawer)
- [reflection.html](./reflection.html) — Reflection & Strategy
- [tasks.html](./tasks.html) — Tasks
- [profile.html](./profile.html) — My Profile (theme toggle lives here)

Or open [index.html](./index.html), which redirects to Dashboard.

## What to try

- Resize the window below ~767px to see the sidebar become a bottom nav and drawers become bottom sheets.
- Click **+ Application** (Dashboard/Applications) to see the Quick Add drawer, including the animated "More details" expander.
- Click any row/card in Applications to open the detail drawer with the status timeline.
- Click the floating **✨** button (bottom-right, every page) to open the Echo panel — it clearly states no AI provider is connected yet and offers a context-export stand-in.
- Toggle dark mode from My Profile → Appearance.
- Try the tab switches on Reflection and Tasks.
- Enable your OS's "reduce motion" setting to confirm transitions shorten/disable.

## Known prototype limitations (expected, not bugs)

- No real data persistence — everything resets on reload.
- No real SSO/Supabase calls — this is Phase 1, before any scaffolding.
- Navigation between pages is plain `<a href>` (no router); shared chrome is duplicated per file since this is a static mockup, not the Angular app.
