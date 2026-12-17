# Reflection & Strategy — wireframe

See [../prototype/reflection.html](../prototype/reflection.html).

## Desktop (≥1024px)

```text
┌───────────┬──────────────────────────────────────────────────────────┐
│ PIVOT  ▾  │ Reflection & Strategy                                    │
│ Dashboard │ [Journal] [Weekly Review] [Strategy & Goals]   [+ Entry]  │
│ Applicat. │ ┌──────────────────────────┐ ┌─────────────────────────┐│
│ Reflection│ │ Dec 15 — Interview debrief│ │ Dec 9 — Weekly review    ││
│ Tasks     │ │ "Went well on system..." │ │ Applications 5/5 ✅      ││
│ Profile   │ │ #interview #acme         │ │ "Followed up faster..." ││
│           │ └──────────────────────────┘ └─────────────────────────┘│
│           │ Entry editor (when creating/editing):                   │
│           │ Title / Date / Content / Mood / Tags / Linked application│
└───────────┴──────────────────────────────────────────────────────────┘
```

## Mobile (<768px)

```text
┌─────────────────────────┐
│ Reflection            +  │
│ [Journal|Review|Strategy]│ ← scrollable segmented control
│ ┌──────────────────────┐│
│ │ Dec 15 — Interview...││
│ └──────────────────────┘│
├───┬───┬───┬───┬────────┤
│Dash│App│Refl│Task│Profile│
└───┴───┴───┴───┴────────┘
```

## Controls / states

- "+ Entry" opens the appropriate form for the active tab (journal vs weekly review template vs strategy experiment).
- Weekly review's stat fields are read-only, pulled from the same canonical source as Dashboard — never re-typed by the user.
- "Create task from this" on any entry → prefilled Task quick add, user confirms before it's created.
