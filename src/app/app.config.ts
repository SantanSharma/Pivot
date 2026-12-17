import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { routes } from './app.routes';
import { SSO_AUTH_CONFIG } from './core/auth';
import { environment } from '../environments/environment';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withViewTransitions()),
    provideHttpClient(withFetch()),
    {
      provide: SSO_AUTH_CONFIG,
      useValue: {
        loginTerminalUrl: environment.loginTerminalUrl,
        currentAppUrl: environment.currentAppUrl,
        tokenStorageKey: 'pivot_auth_token',
        userStorageKey: 'pivot_auth_user',
        enableVisibilityValidation: true,
        enableDebugLogging: !environment.production,
        loginPath: '/login',
        logoutPath: '/logout',
      },
    },
  ],
};
