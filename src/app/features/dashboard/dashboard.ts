import { Component, inject, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/icon/icon';
import { QuickAddDrawer } from '../../shared/quick-add-drawer/quick-add-drawer';
import { ApplicationsStore } from '../../core/data/applications.store';
import { TasksStore } from '../../core/data/tasks.store';
import { ProfileStore } from '../../core/data/profile.store';
import { EchoWidgetService } from '../../shared/echo-widget/echo-widget.service';

@Component({
  imports: [RouterLink, Icon, QuickAddDrawer, DatePipe],
  selector: 'app-dashboard',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  protected readonly applicationsStore = inject(ApplicationsStore);
  protected readonly tasksStore = inject(TasksStore);
  protected readonly profileStore = inject(ProfileStore);
  private readonly echo = inject(EchoWidgetService);

  /** Lives in the shared ProfileStore (core/data/profile.store.ts) now, not a fixed
   * constant, so changing it on the Profile page updates here immediately — same
   * signal, both pages. */
  readonly dailyTarget = this.profileStore.dailyTarget;

  readonly recentApplications = this.applicationsStore.activeApplications;

  readonly progressPercent = computed(() =>
    Math.min(100, Math.round((this.applicationsStore.appliedToday() / this.dailyTarget()) * 100))
  );

  askEchoToPrepare(company: string): void {
    this.echo.askWithPrompt(`Help me prepare for interview at ${company}`);
  }
}
