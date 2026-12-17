# Dashboard — wireframe

See the working version in [../prototype/dashboard.html](../prototype/dashboard.html).

## Desktop (≥1024px)

```text
┌───────────┬──────────────────────────────────────────────────────────┐
│ PIVOT  ▾  │ Today, Wed 16 Dec                         [+ Application] │
│ ─────────│──────────────────────────────────────────────────────────│
│ Dashboard │ ┌──────────────────────────┐ ┌─────────────────────────┐│
│ Applicat. │ │ Applications  3 / 5       │ │ Action queue            ││
│ Reflection│ │ ████████████░░░░  60%     │ │ • Follow up — Acme (due)││
│ Tasks     │ │ 2 remaining      [Add]    │ │ • Review resume         ││
│ Profile   │ └──────────────────────────┘ └─────────────────────────┘│
│           │ [Total 58] [Companies 41] [Active 9] [Resp. 6] [Offers 1]│
│           │ ┌──────────────────────────┐ ┌─────────────────────────┐│
│           │ │ Application trend         │ │ Recent applications     ││
│           │ │ [7d] [30d]  ▂▃▅▆▇▅▃▂      │ │ Acme · Applied · today   ││
│           │ │                           │ │ Globex · Interview       ││
│           │ └──────────────────────────┘ │ Initech · Rejected       ││
│           │                              │ [View all]                ││
│  account  │                              └─────────────────────────┘│
└───────────┴──────────────────────────────────────────────────────────┘
                                                                   (●) ← Echo FAB, fixed
```

## Mobile (<768px)

```text
┌─────────────────────────┐
│ Today, Wed 16          ≡│
│ [+ Application]          │
│ ┌──────────────────────┐│
│ │ Applications 3/5 60% ││
│ └──────────────────────┘│
│ [Total][Companies][...] │ ← horizontally scrollable chip row
│ ┌──────────────────────┐│
│ │ Action queue          ││
│ └──────────────────────┘│
│ ┌──────────────────────┐│
│ │ Recent applications   ││
│ └──────────────────────┘│
│                      (●)│ ← Echo FAB, floats above bottom nav
├───┬───┬───┬───┬────────┤
│Dash│App│Refl│Task│Profile│ ← bottom nav, 5 MVP items
└───┴───┴───┴───┴────────┘
```

## Controls / states

- `+ Application` → opens Quick Add drawer (desktop) / bottom sheet (mobile).
- Summary chips are buttons → navigate to filtered Applications.
- Empty state (no applications): replaces trend+recent cards with a single "Add your first application" card + Quick Add CTA.
- Loading: skeleton cards matching the above layout, not a spinner-only blank page.
