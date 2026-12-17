# Design tokens (proposed, owner approves final palette)

Matches the local prototype in [prototype/](./prototype/). Implemented as CSS variables + a matching Tailwind config in the real app (Phase 2).

## Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg-canvas` | `#f8fafc` | `#0b1220` | Page background |
| `--bg-surface` | `#ffffff` | `#111827` | Cards, panels, drawers |
| `--bg-surface-muted` | `#f1f5f9` | `#1a2334` | Nested surfaces, inputs |
| `--text-primary` | `#1e293b` | `#e2e8f0` | Body/headings |
| `--text-muted` | `#64748b` | `#94a3b8` | Secondary text |
| `--border` | `#e2e8f0` | `#263044` | Dividers, outlines |
| `--accent` | `#4f46e5` (indigo-600) | `#818cf8` | Primary actions, active nav, links |
| `--accent-contrast` | `#ffffff` | `#0b1220` | Text on accent background |
| `--success` | `#16a34a` | `#4ade80` | Offer/positive status |
| `--warning` | `#d97706` | `#fbbf24` | Pending/attention |
| `--danger` | `#dc2626` | `#f87171` | Rejected/destructive |
| `--info` | `#0891b2` | `#22d3ee` | Interview/neutral-positive status |

Status colours are always paired with an icon/label — never the only signal (README §5.1).

## Spacing / radius / shadow

| Token | Value |
|---|---|
| `--space-1..8` | 4/8/12/16/20/24/32/40 px scale |
| `--radius-card` | 12px |
| `--radius-pill` | 999px (filter chips, status pills) |
| `--radius-fab` | 999px (Echo button) |
| `--shadow-card` | `0 1px 2px rgba(0,0,0,.06), 0 1px 3px rgba(0,0,0,.08)` |
| `--shadow-panel` | `0 8px 24px rgba(0,0,0,.18)` (drawers, Echo panel, bottom sheets) |

## Typography

System font stack (`-apple-system, Segoe UI, Roboto, ...`) for fast local-prototype rendering; confirm whether a webfont is wanted in Phase 2. Scale: 12/14/16/18/22/28px, base body at 14–16px depending on density.

## Motion

| Token | Value | Use |
|---|---|---|
| `--motion-fast` | 150ms ease-out | Button/hover/press feedback |
| `--motion-base` | 220ms ease-out | Drawer/bottom-sheet/panel open-close |
| `--motion-page` | 200ms ease-in-out | Route/page transition fade |

All of the above collapse to near-instant (≤1 frame) under `prefers-reduced-motion: reduce`.

## Breakpoints

`360px` (small mobile baseline) · `768px` (sidebar collapses / bottom nav threshold) · `1024px` (full sidebar) · wide desktop beyond that just gets more horizontal breathing room, not a different layout.
