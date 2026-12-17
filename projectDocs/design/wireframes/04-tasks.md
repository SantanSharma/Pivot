# Tasks — wireframe

See [../prototype/tasks.html](../prototype/tasks.html).

## Desktop (≥1024px)

```text
┌───────────┬──────────────────────────────────────────────────────────┐
│ PIVOT  ▾  │ Tasks                                           [+ Task]  │
│ Dashboard │ [Today] [Upcoming] [Overdue] [All] [Completed]            │
│ Applicat. │ ┌──────────────────────────────────────────────────────┐ │
│ Reflection│ │ ☐ Follow up with Acme Corp     Due today   Acme ⋯    │ │
│ Tasks     │ │ ☐ Review resume for Globex     Due tomorrow     ⋯    │ │
│ Profile   │ │ ☑ Prep system design notes     Completed        ⋯    │ │
│           │ └──────────────────────────────────────────────────────┘ │
└───────────┴──────────────────────────────────────────────────────────┘
```

## Mobile (<768px)

```text
┌─────────────────────────┐
│ Tasks                 +  │
│ [Today|Upcoming|Overdue…]│
│ ┌──────────────────────┐│
│ │ ☐ Follow up — Acme    ││
│ │   Due today           ││
│ └──────────────────────┘│
├───┬───┬───┬───┬────────┤
│Dash│App│Refl│Task│Profile│
└───┴───┴───┴───┴────────┘
```

## Controls / states

- Checkbox toggles complete optimistically; rolls back with a toast on failure.
- Overflow menu: edit due date/priority, archive, delete.
- Empty state per tab (e.g. "Nothing overdue — nice work" for Overdue vs "No tasks yet" for All).
