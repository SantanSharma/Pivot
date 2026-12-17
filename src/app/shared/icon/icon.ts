import { Component, input } from '@angular/core';

export type IconName =
  | 'house'
  | 'file-text'
  | 'notebook-pen'
  | 'square-check-big'
  | 'circle-user-round'
  | 'waves'
  | 'x'
  | 'plus'
  | 'search'
  | 'chevron-down'
  | 'calendar'
  | 'link'
  | 'sparkles'
  | 'pencil'
  | 'archive'
  | 'moon'
  | 'sun'
  | 'sliders-horizontal'
  | 'target'
  | 'log-out'
  | 'clock'
  | 'trending-up'
  | 'check'
  | 'send'
  | 'bot';

/**
 * Renders one inline SVG icon from a small local registry of Lucide (ISC-licensed,
 * free) icon paths. lucide-angular's current release only supports Angular up to
 * v21 (see projectDocs/11-DECISIONS.md), so icons are inlined here instead of
 * force-installing an incompatible package; swap to lucide-angular once it adds
 * Angular 22 support.
 */
@Component({
  selector: 'app-icon',
  styleUrl: './icon.css',
  templateUrl: './icon.html',
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input<number>(18);
}
