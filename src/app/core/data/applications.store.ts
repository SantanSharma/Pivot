import { Injectable, signal, computed } from '@angular/core';

export type ApplicationStatusCategory =
  | 'applied'
  | 'response'
  | 'interview'
  | 'pending'
  | 'offer'
  | 'rejected';

export interface ApplicationStatusEvent {
  toStatus: string;
  category: ApplicationStatusCategory;
  occurredAt: Date;
  note?: string;
}

export interface Application {
  id: string;
  serialNo: number;
  company: string;
  role: string;
  appliedOn: Date;
  currentStatus: string;
  currentCategory: ApplicationStatusCategory;
  source?: string;
  jobUrl?: string;
  notes?: string;
  archivedAt?: Date | null;
  history: ApplicationStatusEvent[];
}

export interface QuickAddApplicationInput {
  company: string;
  role?: string;
  source?: string;
  jobUrl?: string;
  notes?: string;
}

/**
 * In-memory data layer standing in for Supabase (not connected yet — see
 * projectDocs/11-DECISIONS.md: local Supabase CLI is a Phase 2 follow-up). The shape
 * mirrors projectDocs/05-DATABASE-AND-RLS.md (`applications` + `application_status_history`)
 * so swapping this for real Supabase-backed repositories later is a drop-in change,
 * not a redesign. Fictional seed data only.
 */
@Injectable({ providedIn: 'root' })
export class ApplicationsStore {
  private nextSerial = 59;
  private readonly applicationsSignal = signal<Application[]>([
    seed(58, 'Acme Corp', 'Frontend Developer', 0, 'Applied', 'applied', 'LinkedIn'),
    seed(57, 'Globex Corp', 'Software Engineer', 1, 'Interview', 'interview', 'Referral'),
    seed(56, 'Initech', 'Tech Lead', 4, 'Rejected', 'rejected', 'Company website'),
    seed(55, 'Umbrella Inc', 'UX Designer', 6, 'Decision Pending', 'pending', 'LinkedIn'),
    seed(54, 'Hooli', 'Backend Engineer', 8, 'Offer Received', 'offer', 'Referral'),
  ]);

  readonly applications = this.applicationsSignal.asReadonly();

  readonly activeApplications = computed(() =>
    this.applicationsSignal().filter((a) => !a.archivedAt)
  );

  readonly appliedToday = computed(() => {
    const today = startOfDay(new Date());
    return this.applicationsSignal().filter(
      (a) => !a.archivedAt && startOfDay(a.appliedOn).getTime() === today.getTime()
    ).length;
  });

  readonly distinctCompanies = computed(
    () => new Set(this.activeApplications().map((a) => a.company.toLowerCase())).size
  );

  readonly activeCount = computed(
    () => this.activeApplications().filter((a) => a.currentCategory !== 'rejected').length
  );

  readonly responseCount = computed(
    () => this.activeApplications().filter((a) => a.currentCategory !== 'applied').length
  );

  readonly offerCount = computed(
    () => this.activeApplications().filter((a) => a.currentCategory === 'offer').length
  );

  getById(id: string): Application | undefined {
    return this.applicationsSignal().find((a) => a.id === id);
  }

  /** Atomic in this in-memory store by construction; the real Supabase RPC
   * (projectDocs/05-DATABASE-AND-RLS.md) must insert the row + first history event
   * together the same way. */
  quickAdd(input: QuickAddApplicationInput): Application {
    const serialNo = this.nextSerial++;
    const now = new Date();
    const application: Application = {
      id: crypto.randomUUID(),
      serialNo,
      company: input.company.trim(),
      role: input.role?.trim() || '',
      appliedOn: now,
      currentStatus: 'Applied',
      currentCategory: 'applied',
      source: input.source,
      jobUrl: input.jobUrl,
      notes: input.notes,
      archivedAt: null,
      history: [{ toStatus: 'Applied', category: 'applied', occurredAt: now }],
    };
    this.applicationsSignal.update((list) => [application, ...list]);
    return application;
  }

  changeStatus(id: string, toStatus: string, category: ApplicationStatusCategory, note?: string): void {
    const occurredAt = new Date();
    this.applicationsSignal.update((list) =>
      list.map((a) =>
        a.id === id
          ? {
              ...a,
              currentStatus: toStatus,
              currentCategory: category,
              history: [...a.history, { toStatus, category, occurredAt, note }],
            }
          : a
      )
    );
  }

  archive(id: string): void {
    this.applicationsSignal.update((list) =>
      list.map((a) => (a.id === id ? { ...a, archivedAt: new Date() } : a))
    );
  }

  restore(id: string): void {
    this.applicationsSignal.update((list) =>
      list.map((a) => (a.id === id ? { ...a, archivedAt: null } : a))
    );
  }
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function seed(
  serialNo: number,
  company: string,
  role: string,
  daysAgo: number,
  status: string,
  category: ApplicationStatusCategory,
  source: string
): Application {
  const appliedOn = new Date();
  appliedOn.setDate(appliedOn.getDate() - daysAgo);
  return {
    id: crypto.randomUUID(),
    serialNo,
    company,
    role,
    appliedOn,
    currentStatus: status,
    currentCategory: category,
    source,
    archivedAt: null,
    history: [{ toStatus: 'Applied', category: 'applied', occurredAt: appliedOn }],
  };
}
