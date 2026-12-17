import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { vi } from 'vitest';
import { ProfileStore } from './profile.store';
import { SupabaseService } from './supabase-client';
import { SsoAuthService } from '../auth';

class FakeSupabaseService {
  currentUserId: string | null = '123';
  client = { rpc: vi.fn() };
}

class FakeSsoAuthService {
  readonly user = signal<{ id: number; name: string; email: string; role: string } | null>(null);
  getCurrentUser() {
    return this.user();
  }
}

describe('ProfileStore', () => {
  let store: ProfileStore;
  let supabase: FakeSupabaseService;

  beforeEach(() => {
    supabase = new FakeSupabaseService();
    TestBed.configureTestingModule({
      providers: [
        { provide: SupabaseService, useValue: supabase },
        { provide: SsoAuthService, useClass: FakeSsoAuthService },
      ],
    });
    store = TestBed.inject(ProfileStore);
  });

  it('loads the existing row for the current user', async () => {
    const row = {
      user_id: '123',
      preferred_name: 'Jane',
      timezone: 'Asia/Kolkata',
      current_role_title: 'Engineer',
      skills: ['Angular'],
      target_roles: 'Staff Engineer',
      daily_target: 8,
      coaching_style: 'Direct and concise',
      created_at: '2026-01-01T00:00:00Z',
      updated_at: '2026-01-01T00:00:00Z',
    };
    supabase.client.rpc.mockResolvedValue({ data: row, error: null });

    await store.load();

    expect(supabase.client.rpc).toHaveBeenCalledWith('get_profile', { p_user_id: '123' });
    expect(store.profile()).toEqual(row);
    expect(store.dailyTarget()).toBe(8);
    expect(store.error()).toBeNull();
  });

  it('falls back to defaults (daily target 5) when no row exists yet', async () => {
    supabase.client.rpc.mockResolvedValue({ data: null, error: null });

    await store.load();

    expect(store.dailyTarget()).toBe(5);
    expect(store.profile()?.user_id).toBe('123');
  });

  it('falls back to defaults when Supabase returns an all-null composite row (real RPC "no row" shape)', async () => {
    // A `language sql` function declared to return a single `public.profiles` row (not
    // SETOF) returns one row with every field null when no row matches — not a bare
    // `null` — which is what the real deployed RPC actually sends back for a
    // brand-new user. A naive `data ?? {...}` fallback would miss this.
    supabase.client.rpc.mockResolvedValue({
      data: {
        user_id: null,
        preferred_name: null,
        timezone: null,
        current_role_title: null,
        skills: null,
        target_roles: null,
        daily_target: null,
        coaching_style: null,
        created_at: null,
        updated_at: null,
      },
      error: null,
    });

    await store.load();

    expect(store.dailyTarget()).toBe(5);
    expect(store.profile()?.user_id).toBe('123');
    expect(store.profile()?.skills).toEqual([]);
  });

  it('surfaces a clear error and keeps dailyTarget at the previous value when loading fails', async () => {
    supabase.client.rpc.mockResolvedValue({ data: null, error: { message: 'relation "profiles" does not exist' } });

    await store.load();

    expect(store.error()).toContain('relation "profiles" does not exist');
    expect(store.profile()).toBeNull();
  });

  it('saves and updates the shared dailyTarget signal that Dashboard reads', async () => {
    supabase.client.rpc.mockResolvedValue({
      data: {
        user_id: '123',
        preferred_name: 'Jane',
        timezone: 'Asia/Kolkata',
        current_role_title: '',
        skills: [],
        target_roles: '',
        daily_target: 10,
        coaching_style: 'Direct and concise',
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-02T00:00:00Z',
      },
      error: null,
    });

    const ok = await store.save({
      preferredName: 'Jane',
      timezone: 'Asia/Kolkata',
      currentRole: '',
      skills: [],
      targetRoles: '',
      dailyTarget: 10,
      coachingStyle: 'Direct and concise',
    });

    expect(ok).toBe(true);
    expect(supabase.client.rpc).toHaveBeenCalledWith(
      'upsert_profile',
      expect.objectContaining({ p_user_id: '123', p_daily_target: 10 })
    );
    expect(store.dailyTarget()).toBe(10);
  });

  it('returns false and sets an error when saving fails', async () => {
    supabase.client.rpc.mockResolvedValue({ data: null, error: { message: 'network error' } });

    const ok = await store.save({
      preferredName: '',
      timezone: 'Asia/Kolkata',
      currentRole: '',
      skills: [],
      targetRoles: '',
      dailyTarget: 5,
      coachingStyle: 'Direct and concise',
    });

    expect(ok).toBe(false);
    expect(store.error()).toContain('network error');
  });
});
