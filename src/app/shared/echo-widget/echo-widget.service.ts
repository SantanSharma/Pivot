import { Injectable, signal } from '@angular/core';

export interface EchoMessage {
  role: 'user' | 'assistant';
  text: string;
}

/**
 * Backs the global Echo floating button/panel (PIVOT_README.md §4.2, §6.12). Any page
 * can open Echo with a prefilled prompt (e.g. Dashboard's "Prepare" action) through
 * this shared, app-wide service — the panel itself lives once in AppShell, outside
 * the router-outlet, so its state persists across route navigation.
 *
 * No AI provider is connected yet (MVP — README §13.1): asking a question always
 * returns the same "not connected" explanation plus the manual context-export
 * affordance, never a fabricated answer.
 */
@Injectable({ providedIn: 'root' })
export class EchoWidgetService {
  private readonly openSignal = signal(false);
  private readonly messagesSignal = signal<EchoMessage[]>([]);

  readonly isOpen = this.openSignal.asReadonly();
  readonly messages = this.messagesSignal.asReadonly();

  open(): void {
    this.openSignal.set(true);
  }

  close(): void {
    this.openSignal.set(false);
  }

  toggle(): void {
    this.openSignal.update((v) => !v);
  }

  /** Opens Echo with a prefilled user prompt and the standard "not connected" reply. */
  askWithPrompt(prompt: string): void {
    this.messagesSignal.set([
      { role: 'user', text: prompt },
      {
        role: 'assistant',
        text:
          "Echo isn't connected yet — once a provider is approved (Phase 6) I'll answer this using your real Pivot data. For now you can export this context and paste it into your own AI chat.",
      },
    ]);
    this.open();
  }

  reset(): void {
    this.messagesSignal.set([]);
  }
}
