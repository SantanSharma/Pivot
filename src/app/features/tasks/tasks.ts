import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Icon } from '../../shared/icon/icon';
import { PivotTask, TaskCategory, TasksStore } from '../../core/data/tasks.store';

type TaskTab = 'today' | 'upcoming' | 'overdue' | 'all' | 'completed';

@Component({
  imports: [DatePipe, FormsModule, Icon],
  selector: 'app-tasks',
  styleUrl: './tasks.css',
  templateUrl: './tasks.html',
})
export class Tasks {
  protected readonly store = inject(TasksStore);

  readonly activeTab = signal<TaskTab>('today');
  readonly isDrawerOpen = signal(false);
  readonly moreDetailsOpen = signal(false);

  title = '';
  description = '';
  category: TaskCategory = 'General';
  priority: 'Low' | 'Normal' | 'High' = 'Normal';
  dueOn = '';

  get visibleTasks(): PivotTask[] {
    switch (this.activeTab()) {
      case 'today':
        return this.store.today();
      case 'upcoming':
        return this.store.upcoming();
      case 'overdue':
        return this.store.overdue();
      case 'completed':
        return this.store.completed();
      default:
        return this.store.tasks();
    }
  }

  selectTab(tab: TaskTab): void {
    this.activeTab.set(tab);
  }

  openDrawer(): void {
    this.isDrawerOpen.set(true);
  }

  closeDrawer(): void {
    this.isDrawerOpen.set(false);
  }

  toggleMoreDetails(): void {
    this.moreDetailsOpen.update((v) => !v);
  }

  toggleComplete(task: PivotTask, completed: boolean): void {
    this.store.toggleComplete(task.id, completed);
  }

  save(): void {
    if (!this.title.trim()) return;
    this.store.quickAdd({
      title: this.title,
      description: this.description || undefined,
      category: this.category,
      priority: this.priority,
      dueOn: this.dueOn ? new Date(this.dueOn) : undefined,
    });
    this.title = '';
    this.description = '';
    this.dueOn = '';
    this.closeDrawer();
  }
}
