import { Component, OnInit, inject } from '@angular/core';
import { SsoAuthService } from './core/auth';
import { AppShell } from './layout/app-shell/app-shell';

@Component({
  imports: [AppShell],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  private ssoAuth = inject(SsoAuthService);

  readonly isAuthenticated = this.ssoAuth.isAuthenticated;

  ngOnInit(): void {
    // Handles the LoginTerminal redirect handoff (token/user in the URL) or
    // redirects to LoginTerminal if there is no valid session — see PIVOT_README.md §6.1.
    this.ssoAuth.initializeAuth();
    this.ssoAuth.setupVisibilityListener();
  }
}
