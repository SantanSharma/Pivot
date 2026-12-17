import { Injectable, inject, signal, computed, effect } from '@angular/core';
import { SupabaseService } from './supabase-client';
import { SsoAuthService } from '../auth';

export interface ProfileRecord {
  user_id: string;
  preferred_name: string;
  timezone: string;
  current_role_title: string;
  skills: string[];
  target_roles: string;
  daily_target: number;
  coaching_style: string;
  created_at: string;
  updated_at: string;
}

export interface ProfileInput {
  preferredName: string;
  timezone: string;
  currentRole: string;
  skills: string[];
  targetRoles: string;
  dailyTarget: number;
  coachingStyle: string;
}

const DEFAULTS: ProfileInput = {
  preferredName: '',
  timezone: 'Asia/Kolkata',
  currentRole: '',
  skills: [],
  targetRoles: '',
  dailyTarget: 5,
  coachingStyle: 'Direct and concise',
};

/**
 * Supabase-backed replacement for Profile's previous local-only component state
 * (projectDocs/13-TASKS.md PROFILE-UI-01). A single shared, app-wide signal so that
 * Dashboard's daily-target display updates the moment Profile saves a new value,
 * without either page needing to know about the other (README issue: "target changed
 * in Profile doesn't change on Dashboard").
 */
@Injectable({ providedIn: 'root' })
export class ProfileStore {
  private readonly supabase = inject(SupabaseService);
  private readonly ssoAuth = inject(SsoAuthService);

  private readonly profileSignal = signal<ProfileRecord | null>(null);
  private readonly loadingSignal = signal(false);
  private readonly savingSignal = signal(false);
  private readonly errorSignal = signal<string | null>(null);

  readonly profile = this.profileSignal.asReadonly();
  readonly loading = this.loadingSignal.asReadonly();
  readonly saving = this.savingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  /** Defaults to 5 (the previous hard-coded Dashboard constant) until the real row loads. */
  readonly dailyTarget = computed(() => this.profileSignal()?.daily_target ?? DEFAULTS.dailyTarget);

  // Plain field, not a signal: the effect below must only ever auto-trigger one load
  // attempt per session. Guarding on `!this.profileSignal()` alone would retry forever
  // on every failure, because loadingSignal flips true/false each attempt and re-runs
  // the effect while profileSignal is still null.
  private hasAttemptedLoad = false;

  constructor() {
    effect(() => {
      const user = this.ssoAuth.user();
      if (user && !this.hasAttemptedLoad) {
        this.hasAttemptedLoad = true;
        void this.load();
      }
    });
  }

  async load(): Promise<void> {
    const userId = this.supabase.currentUserId;
    if (!userId) return;

    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    try {
      const { data, error } = await this.supabase.client.rpc('get_profile', { p_user_id: userId });
      if (error) throw error;

      // A `language sql` RPC declared to return a single composite row (not SETOF)
      // yields one row with every field null — not a bare JS `null` — when no row
      // matches, per Postgres/PostgREST's handling of "no rows" for scalar/composite
      // returns. `data ?? {...}` alone would miss this and store an all-null profile.
      this.profileSignal.set(
        data?.user_id != null
          ? data
          : {
              user_id: userId,
              preferred_name: DEFAULTS.preferredName,
              timezone: DEFAULTS.timezone,
              current_role_title: DEFAULTS.currentRole,
              skills: DEFAULTS.skills,
              target_roles: DEFAULTS.targetRoles,
              daily_target: DEFAULTS.dailyTarget,
              coaching_style: DEFAULTS.coachingStyle,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            }
      );
    } catch (err) {
      this.errorSignal.set(describeError(err, 'load your profile'));
    } finally {
      this.loadingSignal.set(false);
    }
  }

  async save(input: ProfileInput): Promise<boolean> {
    const userId = this.supabase.currentUserId;
    if (!userId) {
      this.errorSignal.set("Can't save — you're not signed in.");
      return false;
    }

    this.savingSignal.set(true);
    this.errorSignal.set(null);
    try {
      const { data, error } = await this.supabase.client.rpc('upsert_profile', {
        p_user_id: userId,
        p_preferred_name: input.preferredName,
        p_timezone: input.timezone,
        p_current_role: input.currentRole,
        p_skills: input.skills,
        p_target_roles: input.targetRoles,
        p_daily_target: input.dailyTarget,
        p_coaching_style: input.coachingStyle,
      });
      if (error) throw error;

      this.profileSignal.set(data);
      return true;
    } catch (err) {
      this.errorSignal.set(describeError(err, 'save your profile'));
      return false;
    } finally {
      this.savingSignal.set(false);
    }
  }
}

function describeError(err: unknown, action: string): string {
  const message =
    err instanceof Error
      ? err.message
      : err && typeof err === 'object' && 'message' in err
        ? String((err as { message: unknown }).message)
        : String(err);
  return `Couldn't ${action} (${message}). Check that the Supabase migrations in supabase/migrations have been run — see supabase/README.md.`;
}
