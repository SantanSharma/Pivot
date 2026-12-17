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
 * The SSO JWT is attached as the bearer token on every PostgREST request so that, once
 * the Supabase project is configured to verify Sanrachna SSO's JWTs (see
 * supabase/README.md "JWT bridge"), `auth.jwt()` is populated inside policies/RPCs too.
 * Until that one-time project configuration is done, Supabase simply treats requests
 * as `anon` and the RPCs fall back to trusting the `p_user_id` parameter the caller
 * supplies — see projectDocs/11-DECISIONS.md for why that's an accepted interim model
 * for a single-owner personal workspace.
 */
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private readonly ssoAuth = inject(SsoAuthService);

  readonly client: SupabaseClient = createClient(environment.supabaseUrl, environment.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    accessToken: async () => this.ssoAuth.getToken(),
  });

  /** Stable per-user key for `user_id` columns — the SSO JWT `sub` claim (README §7.1's
   * identity convention), decoded once at login by SsoAuthService. */
  get currentUserId(): string | null {
    const user = this.ssoAuth.getCurrentUser();
    return user ? String(user.id) : null;
  }
}
