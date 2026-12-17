# 05 — Database and RLS (MVP entities)

Full future schema: README §7.1. This file defines only the tables needed for the MVP feature set (Dashboard, Applications, Reflection, Tasks, Profile, Echo-shell). Interviews, Knowledge Library, Resume Vault and AI tables are deferred — do not create them yet.

## Identity convention

Every table below has `user_id` = the Sanrachna SSO user's `sub` claim (stored as `text`, since it originates outside Supabase's own `auth.users`, pending the bridging decision in [04-ARCHITECTURE.md](./04-ARCHITECTURE.md)). If approach 1 (third-party JWT auth) is confirmed working, `user_id` can be typed to align with Supabase's own `auth.uid()` return type; if approach 2 (Edge Function mediation) is required, `user_id` stays a plain validated text column and RLS is backed up by explicit ownership checks in every RPC/Edge Function.

## ERD (MVP scope)

```mermaid
erDiagram
    PROFILES ||--o{ GOALS : has
    PROFILES ||--o{ DAILY_TARGET_HISTORY : has
    PROFILES ||--o{ COMPANIES : owns
    PROFILES ||--o{ APPLICATION_SOURCES : owns
    PROFILES ||--o{ APPLICATION_STATUSES : owns
    PROFILES ||--o{ APPLICATIONS : owns
    PROFILES ||--o{ REFLECTIONS : owns
    PROFILES ||--o{ STRATEGIES : owns
    PROFILES ||--o{ TASKS : owns
    PROFILES ||--o{ TAGS : owns
    PROFILES ||--|| USER_SETTINGS : has

    COMPANIES ||--o{ APPLICATIONS : "referenced by"
    APPLICATION_SOURCES ||--o{ APPLICATIONS : "referenced by"
    APPLICATION_STATUSES ||--o{ APPLICATIONS : "current status"
    APPLICATIONS ||--o{ APPLICATION_STATUS_HISTORY : has
    APPLICATIONS ||--o{ APPLICATION_NOTES : has
    APPLICATIONS ||--o{ APPLICATION_TAGS : has
    TAGS ||--o{ APPLICATION_TAGS : has
    APPLICATIONS ||--o{ TASKS : "optionally linked from"
    REFLECTIONS ||--o{ TASKS : "optionally linked from"
    STRATEGIES }o--o{ GOALS : "optionally relates to"
```

## Tables

### `profiles`
`user_id` (PK, text, = SSO sub) · `preferred_name` · `timezone` (IANA) · `career_summary` (jsonb: roles/responsibilities/achievements — simple structured fields for MVP, no `profile_experiences`/`profile_skills` split table yet) · `skills` (jsonb array) · `career_goals` (jsonb) · `ai_preferences` (jsonb, inert until Phase 6) · `created_at` · `updated_at`.

### `companies`
`id` (uuid PK) · `user_id` · `display_name` · `normalized_key` (unique per `user_id`) · `created_at`.

### `application_sources`
`id` (uuid PK) · `user_id` · `name` · `is_active` · `source_url` (nullable) · seeded defaults (LinkedIn, Company website, Referral, Recruiter) on first profile creation.

### `application_statuses`
`id` (uuid PK) · `user_id` · `label` · `normalized_label` · `category` (enum: applied/response/screening/assessment/interview/pending/offer/accepted/rejected/withdrawn/closed) · `is_terminal` · `colour_token` · `display_order` · `is_active` · seeded from README §6.13 starter workflow on first profile creation; `Applied` cannot be deactivated while it is the only non-deactivatable default-on-create status.

### `applications`
`id` (uuid PK) · `user_id` · `serial_no` (int, unique per `user_id`, assigned by a per-user Postgres sequence/locked counter — never `max()+1` from the client) · `company_id` (FK → companies, same user) · `role` (nullable) · `current_status_id` (FK → application_statuses, same user) · `applied_on` (date) · `source_id` (FK, nullable) · `source_url` / `job_url` (nullable) · `description` (text, nullable) · `role_details` (jsonb: location, work mode, employment type, salary) · `priority` (nullable) · `notes` (text, nullable — or see `application_notes` if multiple timestamped notes are needed) · `archived_at` (nullable) · `created_at` · `updated_at`.

### `application_status_history`
`id` (uuid PK) · `user_id` · `application_id` (FK) · `from_status_label`/`to_status_label` (snapshotted text, not just FK, so renaming a status later doesn't rewrite history) · `category_snapshot` · `is_terminal_snapshot` · `occurred_at` (timestamptz, user-supplied event time) · `recorded_at` (timestamptz, server clock) · `reason` (nullable) · `actor` (`user` | `import` — `ai_proposal` added only when Echo gets write access, Phase 7) · append-only; corrections are new rows, never `UPDATE`/`DELETE` of history rows under normal application code paths.

### `application_notes`
`id` (uuid PK) · `user_id` · `application_id` (FK) · `text` · `created_at`. *(Optional for MVP — a single `notes` text field on `applications` may suffice; confirm with the owner during Phase 2 before building both.)*

### `tags` / `application_tags`
`tags`: `id` (uuid PK) · `user_id` · `label` (normalized, unique per user). `application_tags`: `application_id`, `tag_id` composite PK, both FKs scoped to the same `user_id`.

### `goals`
`id` (uuid PK) · `user_id` · `title` · `category` · `target_metric` (nullable) · `start_date`/`end_date` (nullable) · `state` (Planned/Active/Completed/Paused).

### `daily_target_history`
`id` (uuid PK) · `user_id` · `effective_from` (date, unique per user) · `target_count` (int) · `created_at`. Never delete/overwrite a past row when the user sets a new target — insert a new one effective from today.

### `reflections`
`id` (uuid PK) · `user_id` · `title` · `entry_on` (date) · `content` (text) · `review_type` (journal | weekly_review) · `mood`/`confidence` (nullable int) · `tags` (jsonb array of tag ids or text, MVP-simple) · `linked_application_id` (nullable FK).

### `strategies`
`id` (uuid PK) · `user_id` · `goal_id` (nullable FK) · `reflection_id` (nullable FK) · `hypothesis` · `action` · `success_metric` · `baseline`/`target` (nullable) · `start_date`/`end_date` (nullable) · `outcome` (nullable) · `state` (Planned/Active/Completed/Paused).

### `tasks`
`id` (uuid PK) · `user_id` · `title` · `details` (nullable) · `category` (Follow-up/Interview Prep/Resume/Learning/Strategy/General) · `priority` (nullable) · `due_on`/`due_at` (nullable, one or the other per task) · `completed_at` (nullable) · `archived_at` (nullable) · `linked_application_id`/`linked_reflection_id`/`linked_goal_id`/`linked_strategy_id` (all nullable FKs, same user).

### `user_settings`
`user_id` (PK) · `theme` (system/light/dark) · `default_list_view` (nullable) · `page_size` (int, default reasonable) · retention/sharing flags (inert placeholders until Phase 6).

## Consistency rules carried from the README (§7.2) — apply even in MVP

- Serial numbers: per-user sequence or locked counter via a Postgres function, never computed in the browser.
- Application creation + its first status-history row: one atomic RPC call.
- Status change + history insert: one atomic RPC call; never update `current_status_id` without also inserting a history row.
- All RPCs are `SECURITY INVOKER` by default; any `SECURITY DEFINER` function explicitly re-checks `user_id` ownership, sets a safe `search_path`, and has execute privileges restricted to `authenticated`.
- Indexes: `(user_id, applied_on)`, `(user_id, current_status_id)`, `(user_id, archived_at)`, `(user_id, normalized_key)` on companies, `(user_id, due_on)` on tasks, `(application_id, occurred_at)` on status history — add others only when a real query justifies them.

## RLS policy shape (per table, pseudocode)

```sql
-- Example for `applications`; repeat the pattern per MVP table.
alter table applications enable row level security;

create policy "select own rows" on applications
  for select using (user_id = <verified_sso_user_id_expression>);

create policy "insert own rows" on applications
  for insert with check (user_id = <verified_sso_user_id_expression>);

create policy "update own rows" on applications
  for update using (user_id = <verified_sso_user_id_expression>)
  with check (user_id = <verified_sso_user_id_expression>);

create policy "delete own rows" on applications
  for delete using (user_id = <verified_sso_user_id_expression>);
```

`<verified_sso_user_id_expression>` is `auth.uid()` under bridging approach 1, or omitted entirely (replaced by equivalent ownership checks inside a `SECURITY DEFINER` RPC/Edge Function called only with a pre-verified user id) under approach 2. **Do not write a policy using `auth.uid()` until approach 1 is confirmed working against the real Sanrachna SSO token** — ship a deliberately locked-down default (deny-all for the anon/authenticated Supabase roles, access only via verified RPC) if approach 2 is chosen.

## Testing requirement

Every table above needs an isolation test with **two different SSO users** (not just two UI sessions) before Phase 3 is considered done — see [08-TEST-PLAN.md](./08-TEST-PLAN.md) RLS-01.
