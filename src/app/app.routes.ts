import { Routes } from '@angular/router';
import { ssoAuthGuard } from './core/auth';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    canActivate: [ssoAuthGuard],
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
    title: 'Dashboard | Pivot',
  },
  {
    path: 'applications',
    canActivate: [ssoAuthGuard],
    loadComponent: () =>
      import('./features/applications/applications').then((m) => m.Applications),
    title: 'Applications | Pivot',
  },
  {
    path: 'reflection',
    canActivate: [ssoAuthGuard],
    loadComponent: () => import('./features/reflection/reflection').then((m) => m.Reflection),
    title: 'Reflection & Strategy | Pivot',
  },
  {
    path: 'tasks',
    canActivate: [ssoAuthGuard],
    loadComponent: () => import('./features/tasks/tasks').then((m) => m.Tasks),
    title: 'Tasks | Pivot',
  },
  {
    path: 'profile',
    canActivate: [ssoAuthGuard],
    loadComponent: () => import('./features/profile/profile').then((m) => m.Profile),
    title: 'My Profile | Pivot',
  },
  { path: '**', redirectTo: 'dashboard' },
];
