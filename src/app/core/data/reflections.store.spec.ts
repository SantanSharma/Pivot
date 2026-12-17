import { TestBed } from '@angular/core/testing';
import { ReflectionsStore } from './reflections.store';

describe('ReflectionsStore', () => {
  let store: ReflectionsStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(ReflectionsStore);
  });

  it('adds a new journal entry without discarding existing ones', () => {
    const before = store.journalEntries().length;
    store.addJournalEntry({ title: 'New entry', entryOn: new Date(), content: 'Content', tags: [] });
    expect(store.journalEntries().length).toBe(before + 1);
    expect(store.journalEntries()[0].title).toBe('New entry');
  });

  it('adds a new weekly review entry', () => {
    const before = store.weeklyReviews().length;
    store.addWeeklyReview({
      weekLabel: 'Week of Dec 16–22',
      target: 20,
      actual: 0,
      responses: 0,
      interviews: 0,
      whatWorked: '',
      bottleneck: '',
      commitment: 'Apply daily',
    });
    expect(store.weeklyReviews().length).toBe(before + 1);
  });

  it('adds a new strategy/goal entry with its chosen state', () => {
    const before = store.strategies().length;
    store.addStrategy({
      title: 'Try cold outreach',
      hypothesis: 'Direct outreach to hiring managers gets replies',
      action: 'Message 3 hiring managers a week',
      successMeasure: 'At least 1 reply per week',
      state: 'Planned',
    });
    const after = store.strategies();
    expect(after.length).toBe(before + 1);
    expect(after[0].state).toBe('Planned');
  });
});
