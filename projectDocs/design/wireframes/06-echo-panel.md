# Echo — floating button and panel wireframe

See the live toggle in every prototype page (button bottom-right) — [../prototype/](../prototype/).

## Desktop panel (slide-over, ~400px, right side)

```text
┌─────────────────────────────┐
│ Echo                     [x]│
│ No AI provider connected yet │
│ ─────────────────────────── │
│ You can still export your    │
│ selected context to paste    │
│ into your own AI chat.       │
│ [ Choose context & export ]  │
│ ─────────────────────────── │
│ [ Ask something… ]  (disabled)│
└─────────────────────────────┘
```

## Mobile panel (bottom sheet, ~85% height)

```text
┌─────────────────────────┐
│          ───              │ ← drag handle
│ Echo                   [x]│
│ No AI provider connected  │
│ [ Choose context & export ]│
│ [ Ask something… ] (disabled)│
└─────────────────────────────┘
```

## Floating button

- 56px circular target, bottom-right, 24px inset desktop / 16px inset + safe-area mobile, always above page content, offset above the mobile bottom nav bar.
- Default icon state; small dot only when there's a genuinely new item to review (none in MVP, since there are no live proposals yet).

## Controls / states

- Opening animates a slide/fade (`--motion-base`), respects `prefers-reduced-motion`.
- "Choose context & export" opens a short checklist (Profile basics, selected applications, tasks, reflections) → generates a redacted markdown block with a Copy button.
- Input row is visibly present but disabled with inline text "Connects once an AI provider is set up (Settings → AI & integrations, later phase)" — communicates the feature exists without pretending it works.
