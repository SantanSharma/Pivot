# Pivot — Netlify Functions

## `ai.mts`

Backs Echo/Lili's "Connect" flow and every chat message (`shared/echo-widget/echo-widget.service.ts`).
Runs server-side only — a provider API key is never sent back to the browser once stored.

Request: `POST /.netlify/functions/ai`
```json
{ "action": "connect" | "disconnect" | "chat", "provider": "claude" | "openai", "userId": "123", "apiKey": "...", "messages": [{ "role": "user", "text": "..." }] }
```

### Environment variables

**Important:** Netlify never exposes `netlify.toml`'s `[build.environment]` to
Functions at runtime (only to the build step —
[docs.netlify.com/build/functions/environment-variables](https://docs.netlify.com/build/functions/environment-variables/)).
So the one variable this function actually *requires* has no other option but the
Netlify UI:

| Variable | Where it's set | Notes |
|---|---|---|
| `PIVOT_FUNCTION_SECRET` | **Required.** Netlify dashboard → Site configuration → Environment variables, then redeploy | Must exactly match the `app.pivot_function_secret` Postgres setting — see `supabase/README.md`. No default; without it every connect/disconnect/chat call fails with a clear "Server is missing PIVOT_FUNCTION_SECRET" error. |
| `SUPABASE_URL` | Optional override, same place | Defaults in code to the same public project URL already shipped in `src/environments` — only set this if you point Pivot at a different Supabase project. |
| `SUPABASE_ANON_KEY` | Optional override, same place | Same as above — defaults to the public anon/publishable key already in `src/environments`. |

After adding/changing `PIVOT_FUNCTION_SECRET` in the Netlify UI, **trigger a new
deploy** — environment variable changes don't apply to already-built functions.

### Local testing

Plain `ng serve` / `npm start` has **no handler for `/.netlify/functions/*`** — that's
why Echo's Connect button fails locally with "Something went wrong talking to Echo"
even after the Supabase migrations are run. `netlify dev`'s combined proxy was tried
and dropped here: it broke Angular's Vite-based dev server's ES module responses. Run
two independent servers instead:

1. Terminal 1: `npm start` (or `ng serve --port 4207`) — the Angular app, as always.
2. Terminal 2: `npm run dev` (runs `netlify functions:serve`, serving just this
   function at `http://localhost:9999/.netlify/functions/ai`; CORS is enabled on the
   function for exactly this cross-origin local setup).
3. Set `PIVOT_FUNCTION_SECRET` locally so it matches the Supabase setting
   (supabase/README.md step 2): create a `.env` file at the repo root (already
   gitignored) with:
   ```
   PIVOT_FUNCTION_SECRET=<the same random value you set in Supabase>
   ```
4. Open `http://localhost:4207` as usual — `environment.development.ts`'s
   `aiFunctionsUrl` already points at `http://localhost:9999/.netlify/functions/ai`.
