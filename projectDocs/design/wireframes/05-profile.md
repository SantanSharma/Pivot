# My Profile — wireframe

See [../prototype/profile.html](../prototype/profile.html).

## Desktop (≥1024px)

```text
┌───────────┬──────────────────────────────────────────────────────────┐
│ PIVOT  ▾  │ My Profile                                                │
│ Dashboard │ ┌──────────────┐ Personal basics                          │
│ Applicat. │ │ Avatar/name  │ Name, location, timezone                 │
│ Reflection│ │ from SSO     │ ──────────────────────────────           │
│ Tasks     │ └──────────────┘ Career summary / Skills / Goals          │
│ Profile   │                  ──────────────────────────────           │
│           │                  Preferences for Echo                     │
│           │                  ──────────────────────────────           │
│           │                  AI Memory  — "Coming with Echo" (disabled)│
│           │                  ──────────────────────────────           │
│           │                  Appearance — Theme: (●) System ( ) Light…│
└───────────┴──────────────────────────────────────────────────────────┘
```

## Mobile (<768px)

Same sections stacked full-width, each as an expandable accordion card to avoid one very long scroll feeling unstructured.

```text
┌─────────────────────────┐
│ My Profile                │
│ ▸ Personal basics          │
│ ▸ Career summary            │
│ ▸ Skills                    │
│ ▸ Career goals               │
│ ▸ Preferences for Echo        │
│ ▸ AI Memory (coming soon)      │
│ ▸ Appearance                    │
├───┬───┬───┬───┬────────┤
│Dash│App│Refl│Task│Profile│
└───┴───┴───┴───┴────────┘
```

## Controls / states

- First-use empty state doubles as onboarding: name pre-filled from SSO claim, prompts for timezone + optional daily target inline at the top of this page.
- AI Memory section is visibly present but disabled with a short explanatory note — never hidden, never a broken/clickable-but-nonfunctional control.
