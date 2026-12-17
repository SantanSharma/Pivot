# 06 — Echo (AI) integration

Full design: `PIVOT_README.md` §8. **Nothing in this file is active in the MVP** — Echo ships as a UI shell only (README §13.1); this doc exists so Phase 6 has a ready reference instead of starting from zero.

## MVP-phase behaviour

- Floating button + panel exist and are reachable from every page (see 03-UI-UX-SPEC.md).
- No provider is connected. The panel shows an explicit "Echo isn't connected yet" state.
- The one functional capability available now: **manual context export** — user opts in to specific records (profile fields, selected applications, tasks, reflections), Pivot renders a redacted, copyable markdown snapshot, clearly labelled as not a live connection, for pasting into any external AI chat the user already has.

## Connection matrix (unchanged from README §8.2)

| Provider | Connection | Constraint |
|---|---|---|
| Anthropic Claude | Official API, backend-held key | API billing separate from chat subscription — verify credits. |
| GitHub Copilot | Official Copilot SDK, signed-in/OAuth | Needs a trusted server runtime; verify entitlement before building. |
| OpenAI | Official API, backend-held key | ChatGPT subscription ≠ API billing. |
| Other | Official API only | Verify auth/billing/safety first. |
| None | Context Export | Always available, no live link. |

## Context sources (when live, Phase 6+)

Profile (opt-in fields only), live metrics, selected applications, selected tasks, selected reflections/strategies. Resumes/interviews/library join this list once those features exist. Every source carries `as_of` + a link back to the Pivot record; nothing is sent without the user seeing a preview first.

## Action-safety model (unchanged, Phase 7+)

Read-only first (`get_profile`, `get_metrics`, `list_applications`, `get_application`, `get_tasks`, `get_reflections` when shared). Any write is a `propose_*` action the server validates and the user explicitly approves via a before/after preview — never silent.

## Open items before Phase 6 can start

See [14-OPEN-QUESTIONS.md](./14-OPEN-QUESTIONS.md): which provider first, actual Copilot SDK runtime feasibility, budget/cost ceiling, retention policy for saved chats.
