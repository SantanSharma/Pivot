# 14 — Open questions

| # | Question | Recommended option | Who decides |
|---|---|---|---|
| 1 | Can Supabase's current third-party/custom JWT auth validate the Sanrachna.Ai backend's JWT directly? | Deferred again (2026-12-17) — RPCs trust the caller-supplied `user_id` instead for now; see 11-DECISIONS.md. Revisit before a second account uses Pivot | Owner |
| 2 | Exact Netlify subdomain for Pivot | `pivot-sanrachna.netlify.app` (placeholder) | Owner |
| 3 | Should `application_notes` be its own table or a single `notes` field on `applications` for MVP? | Single field for MVP simplicity; split later if multiple timestamped notes are actually needed | Owner, during Phase 2 |
| 4 | Which AI provider connects first in Phase 6? | Resolved 2026-12-17 — bring-your-own API key for both Anthropic Claude and OpenAI, proxied through `netlify/functions/ai.mts`; GitHub Copilot dropped (no usable third-party API) | Owner |
| 5 | Exact daily-target default (if any) shown to a brand-new user | None — always "Set a target", never a number assumed | Already decided in README §15.3, carried here for visibility |
| 6 | Resume/Interview/Library/Insights detailed schemas | Not designed yet — out of scope until Phase 5 kicks off | Deferred |

Resolve #1 and #2 no later than the start of Phase 2; the others can wait until their respective phase begins.
