-- Pivot — 0002: AI provider connections for Echo/Lili (Claude / OpenAI API keys)
--
-- Backs the "Connect" flow in the Echo panel (projectDocs/06-AI-INTEGRATION.md). Unlike
-- `profiles`, this table holds a secret (the user's own provider API key), so the RPCs
-- that can read or write `api_key` are gated by a second check beyond the anon key: a
-- shared secret (`app.pivot_function_secret`) known only to the Netlify Function that
-- proxies Echo's chat calls (netlify/functions/ai.mts) — never to the browser.
--
-- One-time setup after running this migration (see supabase/README.md for full steps):
--   1. Generate a long random secret, e.g.  openssl rand -base64 32
--   2. alter database postgres set app.pivot_function_secret = '<that secret>';
--   3. Set the identical value as the PIVOT_FUNCTION_SECRET environment variable on
--      the Netlify site (Site configuration → Environment variables), then redeploy.

create table if not exists public.ai_provider_connections (
  user_id text not null,
  provider text not null check (provider in ('claude', 'openai')),
  api_key text not null,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, provider)
);

alter table public.ai_provider_connections enable row level security;
-- No policies on purpose — every access path below re-checks the function secret.

create or replace function public.get_ai_connection_status(p_user_id text)
returns table (provider text, connected boolean, verified_at timestamptz)
language sql
security definer
set search_path = public
as $$
  select p.provider, (c.user_id is not null) as connected, c.verified_at
  from (values ('claude'), ('openai')) as p(provider)
  left join public.ai_provider_connections c
    on c.provider = p.provider and c.user_id = p_user_id;
$$;

create or replace function public.connect_ai_provider(
  p_user_id text,
  p_provider text,
  p_api_key text,
  p_function_secret text
)
returns table (provider text, connected boolean, verified_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_function_secret is distinct from current_setting('app.pivot_function_secret', true) then
    raise exception 'unauthorized' using errcode = '28000';
  end if;

  insert into public.ai_provider_connections (user_id, provider, api_key, verified_at, updated_at)
  values (p_user_id, p_provider, p_api_key, now(), now())
  on conflict (user_id, provider) do update set
    api_key = excluded.api_key,
    verified_at = now(),
    updated_at = now();

  return query select p_provider, true, now();
end;
$$;

create or replace function public.disconnect_ai_provider(
  p_user_id text,
  p_provider text,
  p_function_secret text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_function_secret is distinct from current_setting('app.pivot_function_secret', true) then
    raise exception 'unauthorized' using errcode = '28000';
  end if;

  delete from public.ai_provider_connections where user_id = p_user_id and provider = p_provider;
end;
$$;

-- Only the function-secret-gated RPC may ever read a stored key back out.
create or replace function public.get_ai_connection_secret(
  p_user_id text,
  p_provider text,
  p_function_secret text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  result text;
begin
  if p_function_secret is distinct from current_setting('app.pivot_function_secret', true) then
    raise exception 'unauthorized' using errcode = '28000';
  end if;

  select api_key into result
  from public.ai_provider_connections
  where user_id = p_user_id and provider = p_provider;

  return result;
end;
$$;

grant execute on function public.get_ai_connection_status(text) to anon, authenticated;
grant execute on function public.connect_ai_provider(text, text, text, text) to anon, authenticated;
grant execute on function public.disconnect_ai_provider(text, text, text) to anon, authenticated;
grant execute on function public.get_ai_connection_secret(text, text, text) to anon, authenticated;
