import { Injectable, inject } from '@angular/core';
import { SupabaseClient, createClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';
import { SsoAuthService } from '../auth';

/**
 * Thin wrapper around the Supabase JS client (PIVOT_README.md §7, projectDocs/05-DATABASE-AND-RLS.md).
 *
 * Direct table access from the browser is denied by RLS for every Pivot table — all
 * reads/writes go through `SECURITY DEFINER` RPCs declared in supabase/migrations, so
 * holding the anon/publishable key here is safe (it is meant to be public).
 *
 * Deliberately NOT attaching the Sanrachna SSO JWT as the PostgREST bearer token:
 * Supabase's gateway validates *any* non-empty bearer token against its own configured
 * JWT secret and rejects ones it can't verify with a blanket 401 — before the request
 * even reaches our RPCs — and the SSO JWT isn't signed with Supabase's secret (the
 * JWT-bridge decision, FOUND-05, is still open; see projectDocs/11-DECISIONS.md and
 * supabase/README.md). So every request uses the anon/publishable key as-is, and the
 * RPCs trust the `p_user_id` parameter the caller supplies — an accepted interim model
 * for Pivot's current single-owner scope. Revisit this (and consider re-adding
 * `accessToken`) only once the JWT bridge is actually configured in Supabase.
 */
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private readonly ssoAuth = inject(SsoAuthService);

  readonly client: SupabaseClient = createClient(environment.supabaseUrl, environment.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  /** Stable per-user key for `user_id` columns — the SSO JWT `sub` claim (README §7.1's
   * identity convention), decoded once at login by SsoAuthService. */
  get currentUserId(): string | null {
    const user = this.ssoAuth.getCurrentUser();
    return user ? String(user.id) : null;
  }
}
