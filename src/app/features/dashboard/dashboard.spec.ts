import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { signal } from '@angular/core';
import { Dashboard } from './dashboard';
import { ProfileStore } from '../../core/data/profile.store';
import { SSO_AUTH_CONFIG } from '../../core/auth';

class FakeProfileStore {
  private readonly dailyTargetSignal = signal(5);
  readonly dailyTarget = this.dailyTargetSignal.asReadonly();
  setDailyTarget(value: number) {
    this.dailyTargetSignal.set(value);
  }
}

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;
  let fakeProfileStore: FakeProfileStore;

  beforeEach(async () => {
    fakeProfileStore = new FakeProfileStore();
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        provideHttpClient(),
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

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('reads its daily target live from the shared ProfileStore, reflecting Profile edits immediately', () => {
    expect(component.dailyTarget()).toBe(5);

    fakeProfileStore.setDailyTarget(12);

    expect(component.dailyTarget()).toBe(12);
  });
});
