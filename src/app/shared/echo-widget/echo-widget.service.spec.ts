import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { vi } from 'vitest';
import { EchoWidgetService } from './echo-widget.service';
import { SupabaseService } from '../../core/data/supabase-client';
import { SsoAuthService } from '../../core/auth';
import { environment } from '../../../environments/environment';

class FakeSupabaseService {
  currentUserId: string | null = '123';
  client = { rpc: vi.fn() };
}

class FakeSsoAuthService {
  getCurrentUser() {
    return { id: 123, name: 'Jane', email: 'jane@x.com', role: 'user' };
  }
}

describe('EchoWidgetService', () => {
  let service: EchoWidgetService;
  let supabase: FakeSupabaseService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    supabase = new FakeSupabaseService();
    supabase.client.rpc.mockResolvedValue({ data: [], error: null });
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SupabaseService, useValue: supabase },
        { provide: SsoAuthService, useClass: FakeSsoAuthService },
      ],
    });
    service = TestBed.inject(EchoWidgetService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('keeps the original "not connected" reply when no provider is connected', () => {
    service.askWithPrompt('Help me prepare for interview at Globex Corp');

    const messages = service.messages();
    expect(messages[0]).toEqual({ role: 'user', text: 'Help me prepare for interview at Globex Corp' });
    expect(messages[1].role).toBe('assistant');
    expect(messages[1].text).toContain("isn't connected yet");
  });

  it('connects a provider by verifying the key through the Netlify function, then marks it active', async () => {
    supabase.client.rpc.mockResolvedValue({
      data: [{ provider: 'claude', connected: true, verified_at: '2026-01-01T00:00:00Z' }],
      error: null,
    });

    const connectPromise = service.connect('claude', 'sk-ant-test');
    const req = httpMock.expectOne(environment.aiFunctionsUrl);
    expect(req.request.body).toEqual({ action: 'connect', provider: 'claude', userId: '123', apiKey: 'sk-ant-test' });
    req.flush({ ok: true });

    const ok = await connectPromise;

    expect(ok).toBe(true);
    expect(service.providerStatus().find((p) => p.provider === 'claude')?.connected).toBe(true);
    expect(service.activeProvider()).toBe('claude');
    expect(service.connectError()).toBeNull();
  });

  it('surfaces the Netlify function error when the provider rejects the key', async () => {
    const connectPromise = service.connect('openai', 'bad-key');
    const req = httpMock.expectOne(environment.aiFunctionsUrl);
    req.flush({ ok: false, error: 'OpenAI rejected this API key (401)' }, { status: 200, statusText: 'OK' });

    const ok = await connectPromise;

    expect(ok).toBe(false);
    expect(service.connectError()).toBe('OpenAI rejected this API key (401)');
  });

  it('sends a chat message to the active provider and appends the reply', async () => {
    supabase.client.rpc.mockResolvedValue({
      data: [{ provider: 'claude', connected: true, verified_at: '2026-01-01T00:00:00Z' }],
      error: null,
    });
    const connectPromise = service.connect('claude', 'sk-ant-test');
    httpMock.expectOne(environment.aiFunctionsUrl).flush({ ok: true });
    await connectPromise;

    const sendPromise = service.sendMessage('What should I prep for tomorrow?');
    const chatReq = httpMock.expectOne(environment.aiFunctionsUrl);
    expect(chatReq.request.body.action).toBe('chat');
    chatReq.flush({ ok: true, reply: 'Review the job description and your past answers.' });
    await sendPromise;

    const messages = service.messages();
    expect(messages.at(-2)).toEqual({ role: 'user', text: 'What should I prep for tomorrow?' });
    expect(messages.at(-1)?.text).toBe('Review the job description and your past answers.');
  });

  it('does nothing when sending without a connected provider', async () => {
    await service.sendMessage('Hello?');
    expect(service.messages().length).toBe(0);
    httpMock.expectNone(environment.aiFunctionsUrl);
  });
});
