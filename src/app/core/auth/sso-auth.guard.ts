import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { SsoAuthService } from './sso-auth.service';

/**
 * Pivot has no local sign-in route (README §6.1) — an unauthenticated visit to any
 * MVP route is bounced straight to LoginTerminal by the root App component's
 * initializeAuth() call. This guard exists as a defence-in-depth check for direct
 * deep links that happen to race ahead of that bootstrap.
 */
export const ssoAuthGuard: CanActivateFn = () => {
  const auth = inject(SsoAuthService);
  return auth.isAuthenticated();
};
