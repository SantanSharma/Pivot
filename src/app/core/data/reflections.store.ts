import { Injectable, signal } from '@angular/core';

export type StrategyState = 'Planned' | 'Active' | 'Completed' | 'Paused';

export interface JournalEntry {
  id: string;
  title: string;
  entryOn: Date;
  content: string;
  tags: string[];
}

export interface WeeklyReview {
  id: string;
  weekLabel: string;
  target: number;
  actual: number;
  responses: number;
  interviews: number;
  whatWorked: string;
  bottleneck: string;
  commitment: string;
}

export interface Strategy {
  id: string;
  title: string;
  hypothesis: string;
  action: string;
  successMeasure: string;
  state: StrategyState;
}

/** In-memory stand-in for Supabase's `reflections` / `strategies` tables (see
 * data-store note in applications.store.ts). Fictional seed data only. */
@Injectable({ providedIn: 'root' })
export class ReflectionsStore {
  private readonly journalSignal = signal<JournalEntry[]>([
    {
      id: crypto.randomUUID(),
      title: 'Interview debrief — Globex',
      entryOn: daysAgo(1),
      content:
        'Went well on system design, stumbled on the behavioural question about conflict. Need a sharper STAR story ready.',
      tags: ['#interview', '#globex'],
    },
    {
      id: crypto.randomUUID(),
      title: 'Noticing a pattern',
      entryOn: daysAgo(4),
      content:
        'Applications via referral get a response ~2x faster than cold applications. Worth prioritising this week.',
      tags: ['#strategy'],
    },
  ]);

  private readonly weeklyReviewsSignal = signal<WeeklyReview[]>([
    {
      id: crypto.randomUUID(),
      weekLabel: 'Week of Dec 9–15',
      target: 25,
      actual: 27,
      responses: 4,
      interviews: 1,
      whatWorked: 'Followed up within 3 days every time — faster than usual.',
      bottleneck: 'Spent too long tailoring resumes for low-priority roles.',
      commitment: 'Cap resume tailoring at 10 minutes per application',
    },
  ]);

  private readonly strategiesSignal = signal<Strategy[]>([
    {
      id: crypto.randomUUID(),
      title: 'Prioritise referrals',
      hypothesis: 'Referred applications get 2x faster responses.',
      action: 'Ask my network for a referral before applying cold where possible.',
      successMeasure: 'Response rate referral vs cold, over 4 weeks.',
      state: 'Active',
    },
    {
      id: crypto.randomUUID(),
      title: 'Tighten behavioural answers',
      hypothesis: '3 polished STAR stories cover 80% of behavioural questions.',
      action: 'Draft in Reflection, practice weekly.',
      successMeasure: 'Confident answer to any behavioural question asked in an interview.',
      state: 'Planned',
    },
  ]);

  readonly journalEntries = this.journalSignal.asReadonly();
  readonly weeklyReviews = this.weeklyReviewsSignal.asReadonly();
  readonly strategies = this.strategiesSignal.asReadonly();

  addJournalEntry(entry: Omit<JournalEntry, 'id'>): void {
    this.journalSignal.update((list) => [{ ...entry, id: crypto.randomUUID() }, ...list]);
  }

  addWeeklyReview(review: Omit<WeeklyReview, 'id'>): void {
    this.weeklyReviewsSignal.update((list) => [{ ...review, id: crypto.randomUUID() }, ...list]);
  }

  addStrategy(strategy: Omit<Strategy, 'id'>): void {
    this.strategiesSignal.update((list) => [{ ...strategy, id: crypto.randomUUID() }, ...list]);
  }
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}
