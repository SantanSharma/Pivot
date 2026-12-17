# 14 — Open questions

| # | Question | Recommended option | Who decides |
|---|---|---|---|
| 1 | Can Supabase's current third-party/custom JWT auth validate the Sanrachna.Ai backend's JWT directly? | Test in Phase 2 (FOUND-05) against a real token before committing; fall back to Edge Function mediation if not | Verified technically, then confirmed by owner |
| 2 | Exact Netlify subdomain for Pivot | `pivot-sanrachna.netlify.app` (placeholder) | Owner |
| 3 | Should `application_notes` be its own table or a single `notes` field on `applications` for MVP? | Single field for MVP simplicity; split later if multiple timestamped notes are actually needed | Owner, during Phase 2 |
| 4 | Which AI provider connects first in Phase 6? | Depends on which the owner already has usable credits/subscription for (Claude API, OpenAI API, or Copilot SDK feasibility spike) | Owner, closer to Phase 6 |
| 5 | Exact daily-target default (if any) shown to a brand-new user | None — always "Set a target", never a number assumed | Already decided in README §15.3, carried here for visibility |
| 6 | Resume/Interview/Library/Insights detailed schemas | Not designed yet — out of scope until Phase 5 kicks off | Deferred |

Resolve #1 and #2 no later than the start of Phase 2; the others can wait until their respective phase begins.
