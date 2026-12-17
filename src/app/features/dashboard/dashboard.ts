import { Component, inject, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Icon } from '../../shared/icon/icon';
import { QuickAddDrawer } from '../../shared/quick-add-drawer/quick-add-drawer';
import { ApplicationsStore } from '../../core/data/applications.store';
import { TasksStore } from '../../core/data/tasks.store';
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
  private readonly echo = inject(EchoWidgetService);

  /** Not yet user-configurable (that's a Phase 3 Settings/Dashboard task, APP-RPC-01+). */
  readonly dailyTarget = 5;

  readonly recentApplications = this.applicationsStore.activeApplications;

  readonly progressPercent = computed(() =>
    Math.min(100, Math.round((this.applicationsStore.appliedToday() / this.dailyTarget) * 100))
  );

  askEchoToPrepare(company: string): void {
    this.echo.askWithPrompt(`Help me prepare for interview at ${company}`);
  }
}
