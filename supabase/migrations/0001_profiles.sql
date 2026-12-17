-- Pivot — 0001: profiles table + RLS + RPCs
--
-- Scope: just enough of projectDocs/05-DATABASE-AND-RLS.md's `profiles` table to back
-- the Profile page (preferred name, timezone, current role, skills, target roles,
-- daily applications target, coaching style) and let Dashboard read the daily target
-- live from the same row.
--
-- Security model (see projectDocs/11-DECISIONS.md "Supabase access, interim"):
-- RLS is enabled with NO policies, so direct table access from the `anon`/
-- `authenticated` roles is denied by default. The only way in is through the
-- `SECURITY DEFINER` RPCs below, which are granted EXECUTE. Until the SSO↔Supabase
-- JWT bridge (FOUND-05) is completed, these RPCs trust the `p_user_id` the caller
-- supplies rather than independently re-verifying it against `auth.jwt()` — acceptable
-- for Pivot's current single-owner scope, revisit before any second account is added.

create table if not exists public.profiles (
  user_id text primary key,
  preferred_name text not null default '',
  timezone text not null default 'Asia/Kolkata',
  current_role_title text not null default '',
  skills jsonb not null default '[]'::jsonb,
  target_roles text not null default '',
  daily_target integer not null default 5,
  coaching_style text not null default 'Direct and concise',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
-- No policies on purpose — see header comment. All access is via the RPCs below.

create or replace function public.get_profile(p_user_id text)
returns public.profiles
language sql
security definer
set search_path = public
as $$
  select * from public.profiles where user_id = p_user_id;
$$;

create or replace function public.upsert_profile(
  p_user_id text,
  p_preferred_name text,
  p_timezone text,
  p_current_role text,
  p_skills jsonb,
  p_target_roles text,
  p_daily_target integer,
  p_coaching_style text
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  result public.profiles;
begin
  insert into public.profiles (
    user_id, preferred_name, timezone, current_role_title, skills, target_roles, daily_target, coaching_style, updated_at
  ) values (
    p_user_id, p_preferred_name, p_timezone, p_current_role, p_skills, p_target_roles, p_daily_target, p_coaching_style, now()
  )
  on conflict (user_id) do update set
    preferred_name = excluded.preferred_name,
    timezone = excluded.timezone,
    current_role_title = excluded.current_role_title,
    skills = excluded.skills,
    target_roles = excluded.target_roles,
    daily_target = excluded.daily_target,
    coaching_style = excluded.coaching_style,
    updated_at = now()
  returning * into result;

  return result;
end;
$$;

grant execute on function public.get_profile(text) to anon, authenticated;
grant execute on function public.upsert_profile(text, text, text, text, jsonb, text, integer, text) to anon, authenticated;
