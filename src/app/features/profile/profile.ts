import { Component, inject, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '../../shared/icon/icon';
import { SsoAuthService } from '../../core/auth';
import { ThemeService } from '../../core/data/theme.service';
import { ProfileStore } from '../../core/data/profile.store';

@Component({
  imports: [FormsModule, Icon],
  selector: 'app-profile',
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile {
  private readonly ssoAuth = inject(SsoAuthService);
  protected readonly theme = inject(ThemeService);
  protected readonly profileStore = inject(ProfileStore);

  readonly user = this.ssoAuth.getCurrentUser();

  // Local editable copies of the Supabase-backed profile row (core/data/profile.store.ts).
  // Synced from the store the first time it loads; Save pushes them back and updates
  // the shared store signal, which Dashboard reads for its live daily target.
  preferredName = this.user?.name ?? '';
  timezone = 'Asia/Kolkata';
  currentRole = '';
  skills: string[] = [];
  newSkill = '';
  targetRoles = '';
  dailyTarget = 5;
  coachingStyle = 'Direct and concise';

  private hasLoadedOnce = false;
  savedJustNow = false;
  private savedTimeout?: ReturnType<typeof setTimeout>;

  constructor() {
    effect(() => {
      const profile = this.profileStore.profile();
      if (!profile || this.hasLoadedOnce) return;
      this.hasLoadedOnce = true;
      this.preferredName = profile.preferred_name || this.user?.name || '';
      this.timezone = profile.timezone;
      this.currentRole = profile.current_role_title;
      this.skills = [...profile.skills];
      this.targetRoles = profile.target_roles;
      this.dailyTarget = profile.daily_target;
      this.coachingStyle = profile.coaching_style;
    });
  }

  get isDarkMode(): boolean {
    return this.theme.preference() === 'dark';
  }

  toggleDarkMode(checked: boolean): void {
    this.theme.setPreference(checked ? 'dark' : 'system');
  }

  addSkill(): void {
    const skill = this.newSkill.trim();
    if (skill && !this.skills.includes(skill)) {
      this.skills = [...this.skills, skill];
    }
    this.newSkill = '';
  }

  removeSkill(skill: string): void {
    this.skills = this.skills.filter((s) => s !== skill);
  }

  async save(): Promise<void> {
    const ok = await this.profileStore.save({
      preferredName: this.preferredName,
      timezone: this.timezone,
      currentRole: this.currentRole,
      skills: this.skills,
      targetRoles: this.targetRoles,
      dailyTarget: Number(this.dailyTarget) || 1,
      coachingStyle: this.coachingStyle,
    });

    if (ok) {
      this.savedJustNow = true;
      clearTimeout(this.savedTimeout);
      this.savedTimeout = setTimeout(() => (this.savedJustNow = false), 2500);
    }
  }

  logout(): void {
    this.ssoAuth.logout();
  }
}
