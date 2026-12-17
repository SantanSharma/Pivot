import { Component, inject, signal, computed } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Icon } from '../../shared/icon/icon';
import { QuickAddDrawer } from '../../shared/quick-add-drawer/quick-add-drawer';
import { Application, ApplicationsStore, ApplicationStatusCategory } from '../../core/data/applications.store';
import { EchoWidgetService } from '../../shared/echo-widget/echo-widget.service';

const STATUS_OPTIONS: { label: string; category: ApplicationStatusCategory }[] = [
  { label: 'Applied', category: 'applied' },
  { label: 'Interview Scheduled', category: 'interview' },
  { label: 'Decision Pending', category: 'pending' },
  { label: 'Offer Received', category: 'offer' },
  { label: 'Rejected', category: 'rejected' },
];

@Component({
  imports: [DatePipe, FormsModule, Icon, QuickAddDrawer],
  selector: 'app-applications',
  styleUrl: './applications.css',
  templateUrl: './applications.html',
})
export class Applications {
  protected readonly store = inject(ApplicationsStore);
  private readonly echo = inject(EchoWidgetService);

  readonly statusOptions = STATUS_OPTIONS;
  readonly searchText = signal('');
  readonly selectedId = signal<string | null>(null);

  readonly filteredApplications = computed(() => {
    const query = this.searchText().trim().toLowerCase();
    const all = this.store.activeApplications();
    if (!query) return all;
    return all.filter(
      (a) => a.company.toLowerCase().includes(query) || a.role.toLowerCase().includes(query)
    );
  });

  readonly selectedApplication = computed<Application | undefined>(() => {
    const id = this.selectedId();
    return id ? this.store.getById(id) : undefined;
  });

  openDetail(id: string): void {
    this.selectedId.set(id);
  }

  closeDetail(): void {
    this.selectedId.set(null);
  }

  changeStatus(option: { label: string; category: ApplicationStatusCategory }): void {
    const app = this.selectedApplication();
    if (!app) return;
    this.store.changeStatus(app.id, option.label, option.category);
  }

  archive(): void {
    const app = this.selectedApplication();
    if (!app) return;
    this.store.archive(app.id);
    this.closeDetail();
  }

  askEchoAboutSelected(): void {
    const app = this.selectedApplication();
    if (!app) return;
    this.echo.askWithPrompt(`Help me prepare for my application at ${app.company}`);
  }
}
