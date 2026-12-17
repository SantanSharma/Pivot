import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { vi } from 'vitest';
import { App } from './app';
import { SsoAuthService } from './core/auth';

class FakeSsoAuthService {
  private authed = signal(false);
  readonly isAuthenticated = this.authed.asReadonly();
  initializeAuth = vi.fn();
  setupVisibilityListener = vi.fn();
  getCurrentUser = vi.fn(() => null);
  getToken = vi.fn(() => null);
  setAuthenticated(value: boolean) {
    this.authed.set(value);
  }
}

describe('App', () => {
  let fakeAuth: FakeSsoAuthService;

  beforeEach(async () => {
    fakeAuth = new FakeSsoAuthService();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient(), { provide: SsoAuthService, useValue: fakeAuth }],
    }).compileComponents();
  });

  it('should create the app and call the SSO bootstrap on init', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(fakeAuth.initializeAuth).toHaveBeenCalled();
    expect(fakeAuth.setupVisibilityListener).toHaveBeenCalled();
  });

  it('shows the Pivot boot/redirect screen while unauthenticated', () => {
    fakeAuth.setAuthenticated(false);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.boot-screen')).toBeTruthy();
    expect(compiled.querySelector('app-shell')).toBeFalsy();
  });

  it('shows the app shell once authenticated', () => {
    fakeAuth.setAuthenticated(true);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('app-shell')).toBeTruthy();
    expect(compiled.querySelector('.boot-screen')).toBeFalsy();
  });
});
