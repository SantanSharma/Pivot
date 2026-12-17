import { Component, HostListener, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '../icon/icon';
import { EchoWidgetService, AiProvider } from './echo-widget.service';

@Component({
  imports: [Icon, FormsModule],
  selector: 'app-echo-widget',
  styleUrl: './echo-widget.css',
  templateUrl: './echo-widget.html',
})
export class EchoWidget {
  protected readonly echo = inject(EchoWidgetService);

  readonly isOpen = this.echo.isOpen;
  readonly messages = this.echo.messages;
  readonly showConnectView = this.echo.showConnectView;
  readonly providerStatus = this.echo.providerStatus;
  readonly activeProvider = this.echo.activeProvider;
  readonly sending = this.echo.sending;
  readonly connecting = this.echo.connecting;
  readonly connectError = this.echo.connectError;
  readonly hasConnectedProvider = this.echo.hasConnectedProvider;

  draft = '';
  readonly apiKeyDrafts: Record<AiProvider, string> = { claude: '', openai: '' };

  toggle(): void {
    this.echo.toggle();
  }

  close(): void {
    this.echo.close();
  }

  toggleConnectView(): void {
    this.echo.toggleConnectView();
  }

  selectProvider(provider: AiProvider): void {
    this.echo.setActiveProvider(provider);
  }

  async connect(provider: AiProvider): Promise<void> {
    const ok = await this.echo.connect(provider, this.apiKeyDrafts[provider]);
    if (ok) this.apiKeyDrafts[provider] = '';
  }

  disconnect(provider: AiProvider): void {
    void this.echo.disconnect(provider);
  }

  async send(): Promise<void> {
    const text = this.draft;
    this.draft = '';
    await this.echo.sendMessage(text);
  }

  chooseContextAndExport(): void {
    // Context-export flow (README §8.7, §13.1) is a Phase 4+ build item; the button
    // exists now so the affordance is visible even before it is wired up.
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }
}
