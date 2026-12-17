import { TestBed } from '@angular/core/testing';
import { ApplicationsStore } from './applications.store';

describe('ApplicationsStore', () => {
  let store: ApplicationsStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(ApplicationsStore);
  });

  it('quick-adds an application with a unique serial and an initial Applied history event', () => {
    const before = store.applications().length;

    const created = store.quickAdd({ company: 'Acme Corp' });

    expect(store.applications().length).toBe(before + 1);
    expect(created.currentStatus).toBe('Applied');
    expect(created.history.length).toBe(1);
    expect(created.history[0].toStatus).toBe('Applied');
  });

  it('assigns a different serial number to each new application, even added back to back', () => {
    const first = store.quickAdd({ company: 'Company A' });
    const second = store.quickAdd({ company: 'Company B' });

    expect(second.serialNo).not.toBe(first.serialNo);
  });

  it('counts today as applied when quick-added just now', () => {
    const before = store.appliedToday();
    store.quickAdd({ company: 'Today Co' });
    expect(store.appliedToday()).toBe(before + 1);
  });

  it('appends a new status history event on change, without discarding prior events', () => {
    const created = store.quickAdd({ company: 'Status Co' });

    store.changeStatus(created.id, 'Interview Scheduled', 'interview', 'Recruiter called');

    const updated = store.getById(created.id);
    expect(updated?.currentStatus).toBe('Interview Scheduled');
    expect(updated?.history.length).toBe(2);
    expect(updated?.history[0].toStatus).toBe('Applied');
    expect(updated?.history[1].toStatus).toBe('Interview Scheduled');
  });

  it('excludes archived applications from active counts but keeps them restorable', () => {
    const created = store.quickAdd({ company: 'Archive Co' });
    const activeBefore = store.activeApplications().length;

    store.archive(created.id);
    expect(store.activeApplications().length).toBe(activeBefore - 1);

    store.restore(created.id);
    expect(store.activeApplications().length).toBe(activeBefore);
  });
});
