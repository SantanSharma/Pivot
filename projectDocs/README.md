# Pivot — projectDocs index

Source of truth for *what* and *why*: [`../PIVOT_README.md`](../PIVOT_README.md). This directory is the working memory for *how* — read it before touching code, and keep it current after every change.

**Current approved phase:** Phase 4 (Tasks, reflection & profile) complete — the real Angular application now exists for the full MVP page set, with in-memory data stores standing in for Supabase (see [12-PROGRESS.md](./12-PROGRESS.md)). Phase 0 and Phase 1 were approved by the owner on 2026-12-16; the owner then explicitly approved proceeding directly through Phases 2–4 on 2026-12-17 after reviewing and requesting fixes to the Phase 1 prototype. Phase 5 (Interviews/Insights/Resume Vault/Library/full Settings) and Phase 6 (real Supabase project + live Echo provider) have not started.

| File | Contents |
|---|---|
| [01-PRODUCT-SPEC.md](./01-PRODUCT-SPEC.md) | Approved goal, in/out of scope, acceptance requirements |
| [02-REQUIREMENTS-AND-FLOWS.md](./02-REQUIREMENTS-AND-FLOWS.md) | User journeys, route permissions, edge cases and state transitions |
| [03-UI-UX-SPEC.md](./03-UI-UX-SPEC.md) | Screen inventory, controls, responsive behaviour, accessibility, component list |
| [design/](./design/) | Desktop/mobile wireframes, tokens, local HTML/CSS prototype, previews |
| [04-ARCHITECTURE.md](./04-ARCHITECTURE.md) | Diagrams, stack/versions, layers, boundaries, deployment topology |
| [05-DATABASE-AND-RLS.md](./05-DATABASE-AND-RLS.md) | ERD, table definitions, data constraints, RLS/identity-bridging strategy, migrations |
| [06-AI-INTEGRATION.md](./06-AI-INTEGRATION.md) | Echo connection matrix, context/consent model, tool contracts, threat model |
| [07-CODING-STANDARDS.md](./07-CODING-STANDARDS.md) | Naming, folder conventions, component patterns, validation, error handling |
| [08-TEST-PLAN.md](./08-TEST-PLAN.md) | Requirement-ID to test mapping, test strategy, acceptance scenarios |
| [09-ROADMAP.md](./09-ROADMAP.md) | Phases, dependencies, scope boundaries, approval gates |
| [10-ENVIRONMENT-AND-DEPLOYMENT.md](./10-ENVIRONMENT-AND-DEPLOYMENT.md) | Setup, env var names, local commands, migration/deploy instructions |
| [11-DECISIONS.md](./11-DECISIONS.md) | Dated decisions, rationale, owner approval, impact |
| [12-PROGRESS.md](./12-PROGRESS.md) | Latest checkpoint, completed/in-progress/blocked work, next step |
| [13-TASKS.md](./13-TASKS.md) | Prioritized scoped tasks with stable IDs, acceptance criteria, dependencies |
| [14-OPEN-QUESTIONS.md](./14-OPEN-QUESTIONS.md) | Unresolved decisions, recommended options, who decides |

## Before starting any session

1. Read `../PIVOT_README.md` section 1, then this index, then [12-PROGRESS.md](./12-PROGRESS.md) and [11-DECISIONS.md](./11-DECISIONS.md).
2. Check [13-TASKS.md](./13-TASKS.md) for the next unblocked task and its acceptance criteria.
3. Inspect actual repo state before assuming anything described here already exists in code.
4. After meaningful work: update 12-PROGRESS.md, record new decisions in 11-DECISIONS.md, and keep this index's "Current approved phase" line accurate.
