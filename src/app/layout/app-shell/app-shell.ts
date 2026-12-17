import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { Icon } from '../../shared/icon/icon';
import { EchoWidget } from '../../shared/echo-widget/echo-widget';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon, EchoWidget],
  selector: 'app-shell',
  styleUrl: './app-shell.css',
  templateUrl: './app-shell.html',
})
export class AppShell {}
