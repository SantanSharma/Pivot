# Pivot — Supabase setup

Pivot's Angular app can't run arbitrary DDL from the browser (the anon/publishable key
only has access to the specific RPCs below, enforced by Row Level Security). You need
to run these migrations once, directly in your Supabase project, before Profile saving
or Echo/Lili's AI connections will work.

## 1. Run the migrations

In the Supabase dashboard for this project → **SQL Editor** → paste and run, in order:

1. [`migrations/0001_profiles.sql`](./migrations/0001_profiles.sql) — the `profiles`
   table backing the Profile page (save button) and Dashboard's live daily target.
2. [`migrations/0002_ai_provider_connections.sql`](./migrations/0002_ai_provider_connections.sql) —
   stores each connected AI provider's API key for Echo/Lili, gated by a function secret
   (see step 2) so only the Netlify Function proxy can ever read a key back out.

(If you have the Supabase CLI linked to this project instead, `supabase db push` works
too — the files are plain, ordered `.sql` migrations.)

## 2. Set the Echo/Lili function secret

`0002_ai_provider_connections.sql`'s write/read RPCs only work for callers who know a
shared secret — this keeps raw provider API keys unreachable even by someone who has
the public anon key, since that alone can't produce the secret.

1. Generate a long random value, e.g. `openssl rand -base64 32` (or any password
   generator — this never needs to be typed by a human, just copied twice).
2. In the SQL Editor, run (replacing the placeholder):
   ```sql
   alter database postgres set app.pivot_function_secret = '<paste the random value>';
   ```
3. In the Netlify site for Pivot → **Site configuration → Environment variables**, add
   an environment variable named `PIVOT_FUNCTION_SECRET` with the *exact same* value,
   then trigger a redeploy (env var changes only take effect on the next deploy/function
   cold start).

## 3. Identity model (read before trusting this with a second account)

Every table is keyed by `user_id` = the Sanrachna SSO user's numeric `sub` claim,
following `projectDocs/05-DATABASE-AND-RLS.md`'s identity convention. RLS is enabled
with **no policies**, so the tables are unreadable/unwritable directly — the only way
in is through the `SECURITY DEFINER` RPCs.

Those RPCs currently trust the `p_user_id` the caller supplies rather than
cryptographically re-deriving it from a verified JWT, because the SSO↔Supabase JWT
bridge is still an open architecture question (`projectDocs/04-ARCHITECTURE.md`,
`13-TASKS.md` FOUND-05). That's recorded as an accepted interim trade-off in
`projectDocs/11-DECISIONS.md` for Pivot's current single-owner scope — revisit before
a second real user ever signs in.

## 4. Provider API keys

Connecting Claude or OpenAI in the Echo panel sends your API key once to a Netlify
Function (`netlify/functions/ai.mts`), which verifies it with a small real call to that
provider and stores it via the gated RPC above. The browser never stores or re-reads
the raw key; every chat message is sent to the same function, which fetches the key
server-side and calls the provider on your behalf. See `netlify/functions/README.md`.
