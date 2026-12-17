import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { vi } from 'vitest';
import { Profile } from './profile';
import { SSO_AUTH_CONFIG } from '../../core/auth';
import { ProfileStore, ProfileRecord } from '../../core/data/profile.store';

function makeRecord(overrides: Partial<ProfileRecord> = {}): ProfileRecord {
  return {
    user_id: '123',
    preferred_name: 'Jane',
    timezone: 'Asia/Kolkata',
    current_role_title: 'Engineer',
    skills: ['Angular'],
    target_roles: 'Staff Engineer',
    daily_target: 7,
    coaching_style: 'Direct and concise',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

class FakeProfileStore {
  private readonly profileSignal = signal<ProfileRecord | null>(null);
  private readonly savingSignal = signal(false);
  readonly profile = this.profileSignal.asReadonly();
  readonly saving = this.savingSignal.asReadonly();
  readonly error = signal<string | null>(null).asReadonly();
  readonly dailyTarget = signal(5).asReadonly();
  save = vi.fn(async () => true);

  setProfile(record: ProfileRecord) {
    this.profileSignal.set(record);
  }
}

describe('Profile', () => {
  let component: Profile;
  let fixture: ComponentFixture<Profile>;
  let fakeProfileStore: FakeProfileStore;

  beforeEach(async () => {
    fakeProfileStore = new FakeProfileStore();
    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [
        provideRouter([]),
        { provide: ProfileStore, useValue: fakeProfileStore },
        {
          provide: SSO_AUTH_CONFIG,
          useValue: {
            loginTerminalUrl: 'https://login.example.test',
            currentAppUrl: 'https://pivot.example.test',
            tokenStorageKey: 'pivot_auth_token_test',
            userStorageKey: 'pivot_auth_user_test',
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Profile);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('fills the form from the Supabase-backed profile once it loads', () => {
    fakeProfileStore.setProfile(makeRecord());
    fixture.detectChanges();

    expect(component.preferredName).toBe('Jane');
    expect(component.currentRole).toBe('Engineer');
    expect(component.dailyTarget).toBe(7);
    expect(component.skills).toEqual(['Angular']);
  });

  it('saves the edited fields through ProfileStore and shows a confirmation', async () => {
    component.preferredName = 'Jane Doe';
    component.dailyTarget = 10;

    await component.save();

    expect(fakeProfileStore.save).toHaveBeenCalledWith(
      expect.objectContaining({ preferredName: 'Jane Doe', dailyTarget: 10 })
    );
    expect(component.savedJustNow).toBe(true);
  });
});
