import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Icon } from '../../shared/icon/icon';
import { ReflectionsStore, StrategyState } from '../../core/data/reflections.store';

type ReflectionTab = 'journal' | 'weekly_review' | 'strategy';

@Component({
  imports: [DatePipe, FormsModule, Icon],
  selector: 'app-reflection',
  styleUrl: './reflection.css',
  templateUrl: './reflection.html',
})
export class Reflection {
  protected readonly store = inject(ReflectionsStore);

  readonly activeTab = signal<ReflectionTab>('journal');
  readonly isEntryDrawerOpen = signal(false);

  // New-entry form state (kept simple — one small form per mode, cleared on save).
  journalTitle = '';
  journalContent = '';
  journalTags = '';
  weeklyLabel = '';
  weeklyTarget = 25;
  weeklyWhatWorked = '';
  weeklyBottleneck = '';
  weeklyCommitment = '';
  strategyTitle = '';
  strategyHypothesis = '';
  strategyAction = '';
  strategyMeasure = '';
  strategyState: StrategyState = 'Planned';

  get addButtonLabel(): string {
    switch (this.activeTab()) {
      case 'weekly_review':
        return 'Weekly review';
      case 'strategy':
        return 'Goal / strategy';
      default:
        return 'Journal entry';
    }
  }

  selectTab(tab: ReflectionTab): void {
    this.activeTab.set(tab);
  }

  openEntryDrawer(tab?: ReflectionTab): void {
    if (tab) this.activeTab.set(tab);
    this.isEntryDrawerOpen.set(true);
  }

  closeEntryDrawer(): void {
    this.isEntryDrawerOpen.set(false);
  }

  saveJournalEntry(): void {
    if (!this.journalTitle.trim()) return;
    this.store.addJournalEntry({
      title: this.journalTitle,
      entryOn: new Date(),
      content: this.journalContent,
      tags: this.journalTags
        .split(' ')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    this.journalTitle = '';
    this.journalContent = '';
    this.journalTags = '';
    this.closeEntryDrawer();
  }

  saveWeeklyReview(): void {
    this.store.addWeeklyReview({
      weekLabel: this.weeklyLabel || 'This week',
      target: this.weeklyTarget,
      actual: 0,
      responses: 0,
      interviews: 0,
      whatWorked: this.weeklyWhatWorked,
      bottleneck: this.weeklyBottleneck,
      commitment: this.weeklyCommitment,
    });
    this.weeklyLabel = '';
    this.weeklyWhatWorked = '';
    this.weeklyBottleneck = '';
    this.weeklyCommitment = '';
    this.closeEntryDrawer();
  }

  saveStrategy(): void {
    if (!this.strategyTitle.trim()) return;
    this.store.addStrategy({
      title: this.strategyTitle,
      hypothesis: this.strategyHypothesis,
      action: this.strategyAction,
      successMeasure: this.strategyMeasure,
      state: this.strategyState,
    });
    this.strategyTitle = '';
    this.strategyHypothesis = '';
    this.strategyAction = '';
    this.strategyMeasure = '';
    this.strategyState = 'Planned';
    this.closeEntryDrawer();
  }
}
