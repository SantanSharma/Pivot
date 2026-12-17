# Applications — wireframe

See [../prototype/applications.html](../prototype/applications.html).

## Desktop (≥1024px)

```text
┌───────────┬──────────────────────────────────────────────────────────┐
│ PIVOT  ▾  │ Applications                              [+ Application] │
│ Dashboard │ [Search…] [Status ▾] [Date ▾] [Source ▾] [Clear]  58 res. │
│ Applicat. │ ┌──────────────────────────────────────────────────────┐ │
│ Reflection│ │ #   Company      Role        Applied   Status    ⋯   │ │
│ Tasks     │ │ 058 Acme Corp     Developer   Today     Applied  ⋯   │ │
│ Profile   │ │ 057 Globex        Engineer    Yest.     Interview⋯   │ │ ← row click opens detail drawer
│           │ │ 056 Initech       Lead         12 Dec    Rejected⋯   │ │
│           │ └──────────────────────────────────────────────────────┘ │
│           │ [Load more]                                              │
└───────────┴──────────────────────────────────────────────────────────┘
```

Detail drawer (slides in from the right over the list, ~440px):

```text
┌─────────────────────────────┐
│ #058 · Acme Corp         [x]│
│ Developer · Applied · today │
│ [Edit] [Archive] [Change ▾] │
│ ─────────────────────────── │
│ Job details / links / notes │
│ Status timeline              │
│  • Applied — today            │
│ [Add follow-up] [Ask Echo]   │
└─────────────────────────────┘
```

## Mobile (<768px)

```text
┌─────────────────────────┐
│ Applications          +  │
│ [Search…]        [Filter]│
│ ┌──────────────────────┐│
│ │ Acme Corp · Developer ││
│ │ Applied · today    ⋯ ││   ← card list, tap opens detail as full bottom sheet
│ └──────────────────────┘│
│ ┌──────────────────────┐│
│ │ Globex · Engineer     ││
│ │ Interview · yesterday ││
│ └──────────────────────┘│
├───┬───┬───┬───┬────────┤
│Dash│App│Refl│Task│Profile│
└───┴───┴───┴───┴────────┘
```

Quick Add drawer/sheet:

```text
Company *  [________________]
Role       [________________]
[More details ▾]              (role, source, URLs, description, salary, tags, priority, notes, follow-up date)
                 [Save & Close]  [Save & Add Another]
```

## Controls / states

- Inline status dropdown on each row/card — changing it opens a small confirm with optional note (never a silent instant change for anything but trivial forward progress).
- Duplicate warning banner inside Quick Add when company+role or job URL looks like an existing application — dismissible, not blocking.
- Empty state: "No applications yet" + Quick Add CTA, same as Dashboard's empty state content.
