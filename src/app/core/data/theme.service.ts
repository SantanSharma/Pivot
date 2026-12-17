import { Injectable, signal } from '@angular/core';

export type ThemePreference = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'pivot_theme';

/** Applies the user's theme preference as `data-theme` on <html>, defaulting to the
 * OS preference until the user explicitly overrides it (README §5.1, §15). */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly preferenceSignal = signal<ThemePreference>(this.readStored());

  readonly preference = this.preferenceSignal.asReadonly();

  constructor() {
    this.apply(this.preferenceSignal());
  }

  setPreference(preference: ThemePreference): void {
    this.preferenceSignal.set(preference);
    localStorage.setItem(STORAGE_KEY, preference);
    this.apply(preference);
  }

  private readStored(): ThemePreference {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'system';
  }

  private apply(preference: ThemePreference): void {
    if (preference === 'system') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', preference);
    }
  }
}
