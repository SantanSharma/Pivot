import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SupabaseService } from '../../core/data/supabase-client';
import { SsoAuthService } from '../../core/auth';

export interface EchoMessage {
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

export type AiProvider = 'claude' | 'openai';

export interface ProviderStatus {
  provider: AiProvider;
  connected: boolean;
  verifiedAt: string | null;
}

const PROVIDERS: AiProvider[] = ['claude', 'openai'];
const ACTIVE_PROVIDER_KEY = 'pivot_echo_active_provider';

/**
 * Backs the global Echo floating button/panel (PIVOT_README.md §4.2, §6.12; "Lili" in
 * the UI). Any page can open Echo with a prefilled prompt (e.g. Dashboard's "Prepare"
 * action) through this shared, app-wide service — the panel itself lives once in
 * AppShell, outside the router-outlet, so its state persists across route navigation.
 *
 * Connecting Claude or OpenAI (projectDocs/06-AI-INTEGRATION.md) is a bring-your-own
 * API-key flow proxied through netlify/functions/ai.mts, so a key is verified with a
 * real call to that provider and then only ever read back server-side — see
 * supabase/README.md. With no provider connected, Echo keeps the original MVP "not
 * connected" behaviour and manual context-export affordance.
 */
@Injectable({ providedIn: 'root' })
export class EchoWidgetService {
  private readonly http = inject(HttpClient);
  private readonly supabase = inject(SupabaseService);
  private readonly ssoAuth = inject(SsoAuthService);

  private readonly openSignal = signal(false);
  private readonly messagesSignal = signal<EchoMessage[]>([]);
  private readonly connectViewSignal = signal(false);
  private readonly providerStatusSignal = signal<ProviderStatus[]>(
    PROVIDERS.map((provider) => ({ provider, connected: false, verifiedAt: null }))
  );
  private readonly activeProviderSignal = signal<AiProvider | null>(this.readStoredActiveProvider());
  private readonly sendingSignal = signal(false);
  private readonly connectingSignal = signal<AiProvider | null>(null);
  private readonly connectErrorSignal = signal<string | null>(null);
  private statusLoaded = false;

  readonly isOpen = this.openSignal.asReadonly();
  readonly messages = this.messagesSignal.asReadonly();
  readonly showConnectView = this.connectViewSignal.asReadonly();
  readonly providerStatus = this.providerStatusSignal.asReadonly();
  readonly sending = this.sendingSignal.asReadonly();
  readonly connecting = this.connectingSignal.asReadonly();
  readonly connectError = this.connectErrorSignal.asReadonly();
  readonly activeProvider = this.activeProviderSignal.asReadonly();
  readonly hasConnectedProvider = computed(() => this.providerStatusSignal().some((p) => p.connected));

  open(): void {
    this.openSignal.set(true);
    if (!this.statusLoaded && this.ssoAuth.getCurrentUser()) {
      this.statusLoaded = true;
      void this.refreshStatus();
    }
  }

  close(): void {
    this.openSignal.set(false);
  }

  toggle(): void {
    this.openSignal.update((v) => !v);
    if (this.openSignal()) this.open();
  }

  toggleConnectView(): void {
    this.connectViewSignal.update((v) => !v);
    this.connectErrorSignal.set(null);
  }

  async refreshStatus(): Promise<void> {
    const userId = this.supabase.currentUserId;
    if (!userId) return;

    const { data, error } = await this.supabase.client.rpc('get_ai_connection_status', { p_user_id: userId });
    if (error) {
      this.connectErrorSignal.set(`Couldn't load connection status (${error.message}).`);
      return;
    }

    const rows = (data ?? []) as Array<{ provider: AiProvider; connected: boolean; verified_at: string | null }>;
    this.providerStatusSignal.set(
      PROVIDERS.map((provider) => {
        const row = rows.find((r) => r.provider === provider);
        return { provider, connected: !!row?.connected, verifiedAt: row?.verified_at ?? null };
      })
    );

    if (!this.activeProviderSignal() || !this.isConnected(this.activeProviderSignal()!)) {
      const firstConnected = this.providerStatusSignal().find((p) => p.connected)?.provider ?? null;
      this.setActiveProvider(firstConnected);
    }
  }

  setActiveProvider(provider: AiProvider | null): void {
    this.activeProviderSignal.set(provider);
    if (provider) localStorage.setItem(ACTIVE_PROVIDER_KEY, provider);
    else localStorage.removeItem(ACTIVE_PROVIDER_KEY);
  }

  async connect(provider: AiProvider, apiKey: string): Promise<boolean> {
    const userId = this.supabase.currentUserId;
    if (!userId) {
      this.connectErrorSignal.set("Can't connect — you're not signed in.");
      return false;
    }
    if (!apiKey.trim()) {
      this.connectErrorSignal.set('Paste an API key first.');
      return false;
    }

    this.connectingSignal.set(provider);
    this.connectErrorSignal.set(null);
    try {
      const result = await firstValueFrom(
        this.http.post<{ ok: boolean; error?: string }>(environment.aiFunctionsUrl, {
          action: 'connect',
          provider,
          userId,
          apiKey: apiKey.trim(),
        })
      );
      if (!result.ok) throw new Error(result.error || 'Connection failed.');

      await this.refreshStatus();
      this.setActiveProvider(provider);
      return true;
    } catch (err) {
      this.connectErrorSignal.set(describeHttpError(err));
      return false;
    } finally {
      this.connectingSignal.set(null);
    }
  }

  async disconnect(provider: AiProvider): Promise<void> {
    const userId = this.supabase.currentUserId;
    if (!userId) return;

    this.connectingSignal.set(provider);
    try {
      await firstValueFrom(
        this.http.post<{ ok: boolean; error?: string }>(environment.aiFunctionsUrl, {
          action: 'disconnect',
          provider,
          userId,
        })
      );
      await this.refreshStatus();
    } catch (err) {
      this.connectErrorSignal.set(describeHttpError(err));
    } finally {
      this.connectingSignal.set(null);
    }
  }

  private isConnected(provider: AiProvider): boolean {
    return !!this.providerStatusSignal().find((p) => p.provider === provider)?.connected;
  }

  /** Opens Echo with a prefilled user prompt. Replies live from the active connected
   * provider when one exists, otherwise the standard "not connected" explanation. */
  askWithPrompt(prompt: string): void {
    this.open();
    this.messagesSignal.set([{ role: 'user', text: prompt }]);

    const provider = this.activeProviderSignal();
    if (provider && this.isConnected(provider)) {
      void this.requestReply(provider);
    } else {
      this.messagesSignal.update((msgs) => [...msgs, notConnectedReply()]);
    }
  }

  async sendMessage(text: string): Promise<void> {
    const trimmed = text.trim();
    const provider = this.activeProviderSignal();
    if (!trimmed || !provider || !this.isConnected(provider) || this.sendingSignal()) return;

    this.messagesSignal.update((msgs) => [...msgs, { role: 'user', text: trimmed }]);
    await this.requestReply(provider);
  }

  private async requestReply(provider: AiProvider): Promise<void> {
    const userId = this.supabase.currentUserId;
    if (!userId) return;

    this.sendingSignal.set(true);
    try {
      const result = await firstValueFrom(
        this.http.post<{ ok: boolean; reply?: string; error?: string }>(environment.aiFunctionsUrl, {
          action: 'chat',
          provider,
          userId,
          messages: this.messagesSignal().map((m) => ({ role: m.role, text: m.text })),
        })
      );
      if (!result.ok || typeof result.reply !== 'string') throw new Error(result.error || 'No reply received.');

      this.messagesSignal.update((msgs) => [...msgs, { role: 'assistant', text: result.reply! }]);
    } catch (err) {
      this.messagesSignal.update((msgs) => [
        ...msgs,
        { role: 'assistant', text: describeHttpError(err), isError: true },
      ]);
    } finally {
      this.sendingSignal.set(false);
    }
  }

  reset(): void {
    this.messagesSignal.set([]);
  }

  private readStoredActiveProvider(): AiProvider | null {
    const stored = localStorage.getItem(ACTIVE_PROVIDER_KEY);
    return stored === 'claude' || stored === 'openai' ? stored : null;
  }
}

function notConnectedReply(): EchoMessage {
  return {
    role: 'assistant',
    text:
      "Echo isn't connected yet — connect Claude or OpenAI with your own API key (gear icon above) " +
      "and I'll answer live. For now you can export this context and paste it into your own AI chat.",
  };
}

function describeHttpError(err: unknown): string {
  if (err && typeof err === 'object' && 'error' in err) {
    const inner = (err as { error?: unknown }).error;
    if (
      inner &&
      typeof inner === 'object' &&
      'error' in inner &&
      typeof (inner as { error?: unknown }).error === 'string'
    ) {
      return (inner as { error: string }).error;
    }
  }
  return err instanceof Error ? err.message : 'Something went wrong talking to Echo.';
}
