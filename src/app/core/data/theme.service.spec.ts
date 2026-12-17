import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    TestBed.configureTestingModule({});
  });

  it('defaults to the system preference (no data-theme attribute) when nothing is stored', () => {
    TestBed.inject(ThemeService);
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('applies and persists an explicit dark preference', () => {
    const service = TestBed.inject(ThemeService);
    service.setPreference('dark');

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('pivot_theme')).toBe('dark');
  });

  it('removes the data-theme attribute when switched back to system', () => {
    const service = TestBed.inject(ThemeService);
    service.setPreference('light');
    service.setPreference('system');

    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });
});
