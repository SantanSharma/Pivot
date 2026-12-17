import type { Context } from '@netlify/functions';

/**
 * Proxies Echo/Lili's "Connect your own Claude/OpenAI API key" flow and every chat
 * message so a provider API key is only ever read/used server-side — see
 * supabase/README.md and projectDocs/06-AI-INTEGRATION.md.
 *
 * Environment variables (Netlify site → Site configuration → Environment variables —
 * NOT netlify.toml's [build.environment], which Netlify never exposes to Functions at
 * runtime, only to the build step):
 *   SUPABASE_URL, SUPABASE_ANON_KEY — optional overrides; default to the same public
 *     values already shipped in src/environments (safe to expose — anon/publishable
 *     key, not a secret). Only set these if you point Pivot at a different Supabase
 *     project without a full redeploy.
 *   PIVOT_FUNCTION_SECRET — required, no default. Must match `app.pivot_function_secret`
 *     set in Supabase via `alter database postgres set app.pivot_function_secret = '...'`
 *     (supabase/README.md).
 */

const DEFAULT_SUPABASE_URL = 'https://wnlmustytpabpximgqrp.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_vemo62Uwah15hMExQ2X1Kg_PhWtSG8v';

const SUPABASE_URL = process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY;
const FUNCTION_SECRET = process.env.PIVOT_FUNCTION_SECRET ?? '';

const ECHO_SYSTEM_PROMPT =
  "You are Echo (shown to the user as 'Lili'), a calm, direct career coach inside Pivot, " +
  'a personal job-search tracker. Help the user plan applications, prepare for interviews ' +
  'and reflect on their job search. Be concise and practical. You do not yet have access ' +
  "to the user's Pivot data in this conversation — if they ask about specific applications " +
  'or tasks, tell them to use the "Choose context & export" option to paste that in.';

type Provider = 'claude' | 'openai';
type ChatMessage = { role: 'user' | 'assistant'; text: string };

interface RequestBody {
  action: 'connect' | 'disconnect' | 'chat';
  provider: Provider;
  userId: string;
  apiKey?: string;
  messages?: ChatMessage[];
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json',
      // Needed for local dev only (browser on ng serve's port calling this function's
      // own port, e.g. 4207 -> 9999 via `netlify functions:serve`) — same-origin once
      // deployed to Netlify, where this header is simply unused/harmless.
      'access-control-allow-origin': '*',
    },
  });
}

function truncate(text: string, max = 300): string {
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

async function callSupabaseRpc(fn: string, params: Record<string, unknown>): Promise<unknown> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(params),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && (data.message || data.hint)) ||
      `Supabase RPC "${fn}" failed (${res.status})`;
    throw new Error(String(message));
  }
  return data;
}

async function verifyProviderKey(provider: Provider, apiKey: string): Promise<void> {
  if (provider === 'claude') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 1,
        messages: [{ role: 'user', content: 'ping' }],
      }),
    });
    if (!res.ok) throw new Error(`Claude rejected this API key (${res.status}): ${truncate(await res.text())}`);
    return;
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      max_tokens: 1,
      messages: [{ role: 'user', content: 'ping' }],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI rejected this API key (${res.status}): ${truncate(await res.text())}`);
}

async function callProviderChat(provider: Provider, apiKey: string, messages: ChatMessage[]): Promise<string> {
  if (provider === 'claude') {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        system: ECHO_SYSTEM_PROMPT,
        messages: messages.map((m) => ({ role: m.role, content: m.text })),
      }),
    });
    if (!res.ok) throw new Error(`Claude request failed (${res.status}): ${truncate(await res.text())}`);
    const data = await res.json();
    const text = data?.content?.[0]?.text;
    if (typeof text !== 'string') throw new Error('Claude returned an unexpected response shape.');
    return text;
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: ECHO_SYSTEM_PROMPT },
        ...messages.map((m) => ({ role: m.role, content: m.text })),
      ],
    }),
  });
  if (!res.ok) throw new Error(`OpenAI request failed (${res.status}): ${truncate(await res.text())}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (typeof text !== 'string') throw new Error('OpenAI returned an unexpected response shape.');
  return text;
}

export default async (req: Request, _context: Context): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    // CORS preflight — only ever sent by a browser calling this function cross-origin,
    // i.e. local dev (see the `json()` comment above). Same-origin requests (deployed,
    // or Netlify Dev's framework proxy) never trigger this.
    return new Response(null, {
      status: 204,
      headers: {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'content-type',
      },
    });
  }
  if (req.method !== 'POST') {
    return json({ ok: false, error: 'Method not allowed' }, 405);
  }
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return json({ ok: false, error: 'Server is missing SUPABASE_URL/SUPABASE_ANON_KEY.' }, 500);
  }

  let body: RequestBody;
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: 'Invalid JSON body.' }, 400);
  }

  const { action, provider, userId } = body;
  if (!userId) return json({ ok: false, error: 'Missing userId.' }, 400);
  if (provider !== 'claude' && provider !== 'openai') {
    return json({ ok: false, error: 'Unknown provider.' }, 400);
  }

  try {
    if (action === 'connect') {
      const apiKey = body.apiKey?.trim();
      if (!apiKey) return json({ ok: false, error: 'Missing apiKey.' }, 400);
      if (!FUNCTION_SECRET) {
        return json({ ok: false, error: 'Server is missing PIVOT_FUNCTION_SECRET — see supabase/README.md.' }, 500);
      }

      await verifyProviderKey(provider, apiKey);
      const rows = (await callSupabaseRpc('connect_ai_provider', {
        p_user_id: userId,
        p_provider: provider,
        p_api_key: apiKey,
        p_function_secret: FUNCTION_SECRET,
      })) as Array<{ provider: string; connected: boolean; verified_at: string }>;

      return json({ ok: true, provider, connected: true, verifiedAt: rows?.[0]?.verified_at ?? new Date().toISOString() });
    }

    if (action === 'disconnect') {
      if (!FUNCTION_SECRET) return json({ ok: false, error: 'Server is missing PIVOT_FUNCTION_SECRET.' }, 500);
      await callSupabaseRpc('disconnect_ai_provider', {
        p_user_id: userId,
        p_provider: provider,
        p_function_secret: FUNCTION_SECRET,
      });
      return json({ ok: true });
    }

    if (action === 'chat') {
      if (!FUNCTION_SECRET) return json({ ok: false, error: 'Server is missing PIVOT_FUNCTION_SECRET.' }, 500);
      const messages = Array.isArray(body.messages) ? body.messages : [];
      if (messages.length === 0) return json({ ok: false, error: 'No messages to send.' }, 400);

      const apiKey = (await callSupabaseRpc('get_ai_connection_secret', {
        p_user_id: userId,
        p_provider: provider,
        p_function_secret: FUNCTION_SECRET,
      })) as string | null;
      if (!apiKey) return json({ ok: false, error: `${provider} isn't connected yet.` }, 409);

      const reply = await callProviderChat(provider, apiKey, messages);
      return json({ ok: true, reply });
    }

    return json({ ok: false, error: 'Unknown action.' }, 400);
  } catch (err) {
    return json({ ok: false, error: err instanceof Error ? err.message : String(err) }, 502);
  }
};

// No explicit `config.path` here on purpose: Netlify Functions already maps this file
// to /.netlify/functions/ai by naming convention, and redeclaring the same path as a
// custom route confused local `netlify dev` routing (404 "Function ai cannot be
// invoked on /.netlify/functions/ai").
