import { Injectable, signal, computed } from '@angular/core';

export type TaskCategory = 'Follow-up' | 'Interview Prep' | 'Resume' | 'Learning' | 'Strategy' | 'General';

export interface PivotTask {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: 'Low' | 'Normal' | 'High';
  dueOn?: Date;
  completedAt?: Date | null;
  linkedApplicationLabel?: string;
}

export interface QuickAddTaskInput {
  title: string;
  description?: string;
  category?: TaskCategory;
  priority?: 'Low' | 'Normal' | 'High';
  dueOn?: Date;
  linkedApplicationLabel?: string;
}

/** In-memory stand-in for Supabase's `tasks` table (see data-store note in
 * applications.store.ts). Fictional seed data only. */
@Injectable({ providedIn: 'root' })
export class TasksStore {
  private readonly tasksSignal = signal<PivotTask[]>([
    task('Follow up with Acme Corp', 'Follow-up', 'Normal', 0, '#058 Acme Corp'),
    task('Review resume for Globex interview', 'Interview Prep', 'High', 0, '#057 Globex Corp'),
    task('Draft STAR story — conflict resolution', 'Learning', 'Normal', 2),
    withCompleted(task('Prep system design notes', 'Interview Prep', 'Normal', -1)),
  ]);

  readonly tasks = this.tasksSignal.asReadonly();

  readonly today = computed(() => this.tasksSignal().filter((t) => !t.completedAt && isToday(t.dueOn)));
  readonly upcoming = computed(() =>
    this.tasksSignal().filter((t) => !t.completedAt && t.dueOn && !isToday(t.dueOn) && t.dueOn > new Date())
  );
  readonly overdue = computed(() =>
    this.tasksSignal().filter((t) => !t.completedAt && t.dueOn && !isToday(t.dueOn) && t.dueOn < new Date())
  );
  readonly completed = computed(() => this.tasksSignal().filter((t) => !!t.completedAt));
  readonly dueTodayOrOverdueCount = computed(() => this.today().length + this.overdue().length);

  quickAdd(input: QuickAddTaskInput): PivotTask {
    const newTask: PivotTask = {
      id: crypto.randomUUID(),
      title: input.title.trim(),
      description: input.description?.trim(),
      category: input.category ?? 'General',
      priority: input.priority ?? 'Normal',
      dueOn: input.dueOn,
      completedAt: null,
      linkedApplicationLabel: input.linkedApplicationLabel,
    };
    this.tasksSignal.update((list) => [newTask, ...list]);
    return newTask;
  }

  toggleComplete(id: string, completed: boolean): void {
    this.tasksSignal.update((list) =>
      list.map((t) => (t.id === id ? { ...t, completedAt: completed ? new Date() : null } : t))
    );
  }
}

function isToday(date?: Date): boolean {
  if (!date) return false;
  const today = new Date();
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}

function task(
  title: string,
  category: TaskCategory,
  priority: 'Low' | 'Normal' | 'High',
  dueInDays: number,
  linkedApplicationLabel?: string
): PivotTask {
  const dueOn = new Date();
  dueOn.setDate(dueOn.getDate() + dueInDays);
  return {
    id: crypto.randomUUID(),
    title,
    category,
    priority,
    dueOn,
    completedAt: null,
    linkedApplicationLabel,
  };
}

function withCompleted(t: PivotTask): PivotTask {
  return { ...t, completedAt: new Date(t.dueOn ?? new Date()) };
}
