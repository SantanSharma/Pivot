import { Component, HostListener, inject } from '@angular/core';
import { Icon } from '../icon/icon';
import { EchoWidgetService } from './echo-widget.service';

@Component({
  imports: [Icon],
  selector: 'app-echo-widget',
  styleUrl: './echo-widget.css',
  templateUrl: './echo-widget.html',
})
export class EchoWidget {
  private readonly echo = inject(EchoWidgetService);

  readonly isOpen = this.echo.isOpen;
  readonly messages = this.echo.messages;

  toggle(): void {
    this.echo.toggle();
  }

  close(): void {
    this.echo.close();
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
