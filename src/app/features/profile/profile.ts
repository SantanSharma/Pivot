import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '../../shared/icon/icon';
import { SsoAuthService } from '../../core/auth';
import { ThemeService } from '../../core/data/theme.service';

@Component({
  imports: [FormsModule, Icon],
  selector: 'app-profile',
  styleUrl: './profile.css',
  templateUrl: './profile.html',
})
export class Profile {
  private readonly ssoAuth = inject(SsoAuthService);
  protected readonly theme = inject(ThemeService);

  readonly user = this.ssoAuth.getCurrentUser();

  // Profile fields are local component state for the MVP (no Supabase `profiles`
  // table yet — see projectDocs/13-TASKS.md, PROFILE-UI-01).
  preferredName = this.user?.name ?? '';
  timezone = 'Asia/Kolkata';
  currentRole = '';
  skills: string[] = ['Angular', 'TypeScript', 'System Design'];
  newSkill = '';
  targetRoles = '';
  dailyTarget = 5;
  coachingStyle = 'Direct and concise';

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

  logout(): void {
    this.ssoAuth.logout();
  }
}
