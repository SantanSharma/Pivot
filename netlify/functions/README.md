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

`netlify dev` (Netlify CLI) picks up `netlify.toml` and serves this function at
`http://localhost:8888/.netlify/functions/ai`; set `PIVOT_FUNCTION_SECRET` in a local
`.env` (gitignored) or via `netlify env:set` before testing the connect/chat actions.
