import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '../icon/icon';
import { ApplicationsStore } from '../../core/data/applications.store';

@Component({
  imports: [FormsModule, Icon],
  selector: 'app-quick-add-drawer',
  styleUrl: './quick-add-drawer.css',
  templateUrl: './quick-add-drawer.html',
})
export class QuickAddDrawer {
  private readonly store = inject(ApplicationsStore);

  readonly isOpen = signal(false);
  readonly moreDetailsOpen = signal(false);

  company = '';
  role = '';
  source = 'LinkedIn';
  jobUrl = '';
  notes = '';

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggleMoreDetails(): void {
    this.moreDetailsOpen.update((v) => !v);
  }

  save(closeAfter: boolean): void {
    if (!this.company.trim()) return;
    this.store.quickAdd({
      company: this.company,
      role: this.role || undefined,
      source: this.source,
      jobUrl: this.jobUrl || undefined,
      notes: this.notes || undefined,
    });
    this.resetForm();
    if (closeAfter) {
      this.close();
    }
  }

  private resetForm(): void {
    this.company = '';
    this.role = '';
    this.jobUrl = '';
    this.notes = '';
  }
}
