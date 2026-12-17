# Pivot — Netlify Functions

## `ai.mts`

Backs Echo/Lili's "Connect" flow and every chat message (`shared/echo-widget/echo-widget.service.ts`).
Runs server-side only — a provider API key is never sent back to the browser once stored.

Request: `POST /.netlify/functions/ai`
```json
{ "action": "connect" | "disconnect" | "chat", "provider": "claude" | "openai", "userId": "123", "apiKey": "...", "messages": [{ "role": "user", "text": "..." }] }
```

### Required environment variables

| Variable | Where it's set | Notes |
|---|---|---|
| `SUPABASE_URL` | `netlify.toml` `[build.environment]` | Public project URL, safe to commit |
| `SUPABASE_ANON_KEY` | `netlify.toml` `[build.environment]` | Public anon/publishable key, safe to commit |
| `PIVOT_FUNCTION_SECRET` | Netlify dashboard → Site configuration → Environment variables (**not** in `netlify.toml`) | Must exactly match the `app.pivot_function_secret` Postgres setting — see `supabase/README.md` |

Without `PIVOT_FUNCTION_SECRET` set, connect/disconnect/chat all fail with a clear
"Server is missing PIVOT_FUNCTION_SECRET" error instead of silently doing nothing.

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
