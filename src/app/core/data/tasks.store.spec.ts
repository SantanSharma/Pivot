import { TestBed } from '@angular/core/testing';
import { TasksStore } from './tasks.store';

describe('TasksStore', () => {
  let store: TasksStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(TasksStore);
  });

  it('quick-adds a task with its description preserved', () => {
    const created = store.quickAdd({ title: 'Follow up with Initech', description: 'Mention the referral from Dana' });

    expect(created.title).toBe('Follow up with Initech');
    expect(created.description).toBe('Mention the referral from Dana');
    expect(store.tasks().some((t) => t.id === created.id)).toBe(true);
  });

  it('buckets a task due today under "today", not "upcoming" or "overdue"', () => {
    const created = store.quickAdd({ title: 'Due today task', dueOn: new Date() });

    expect(store.today().some((t) => t.id === created.id)).toBe(true);
    expect(store.upcoming().some((t) => t.id === created.id)).toBe(false);
    expect(store.overdue().some((t) => t.id === created.id)).toBe(false);
  });

  it('moves a task to completed and out of the today bucket when toggled complete', () => {
    const created = store.quickAdd({ title: 'Toggle me', dueOn: new Date() });

    store.toggleComplete(created.id, true);

    expect(store.completed().some((t) => t.id === created.id)).toBe(true);
    expect(store.today().some((t) => t.id === created.id)).toBe(false);
  });
});
