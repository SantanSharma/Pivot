import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SsoAuthService } from './sso-auth.service';
import { SSO_AUTH_CONFIG, SsoAuthConfig } from './auth.config';

const CONFIG: SsoAuthConfig = {
  loginTerminalUrl: 'https://login.example.test',
  currentAppUrl: 'https://pivot.example.test',
  tokenStorageKey: 'pivot_auth_token',
  userStorageKey: 'pivot_auth_user',
  enableDebugLogging: false,
};

/** Builds a minimal unsigned JWT with the given payload — adequate for testing the
 * client-side decode/expiry logic, which never verifies the signature itself. */
function makeToken(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.signature`;
}

describe('SsoAuthService', () => {
  function createService(): SsoAuthService {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: SSO_AUTH_CONFIG, useValue: CONFIG }],
    });
    return TestBed.inject(SsoAuthService);
  }

  beforeEach(() => {
    localStorage.clear();
  });

  it('restores the session from a still-valid stored token', () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const user = { id: 7, name: 'Jordan Patel', email: 'jordan@example.test', role: 'user' };
    localStorage.setItem(CONFIG.tokenStorageKey, makeToken({ sub: '7', exp }));
    localStorage.setItem(CONFIG.userStorageKey, JSON.stringify(user));

    const service = createService();

    expect(service.isAuthenticated()).toBe(true);
    expect(service.getCurrentUser()).toEqual(user);
    expect(service.getAuthHeader()['Authorization']).toContain('Bearer ');
  });

  it('does not restore the session from an expired stored token', () => {
    const exp = Math.floor(Date.now() / 1000) - 3600;
    localStorage.setItem(CONFIG.tokenStorageKey, makeToken({ sub: '7', exp }));
    localStorage.setItem(
      CONFIG.userStorageKey,
      JSON.stringify({ id: 7, name: 'Jordan Patel', email: 'jordan@example.test', role: 'user' })
    );

    const service = createService();

    expect(service.isAuthenticated()).toBe(false);
  });

  it('reports no auth header when there is no stored token', () => {
    const service = createService();
    expect(service.getAuthHeader()).toEqual({});
  });
});
