import { Routes } from '@angular/router';

export const appRoutes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/signin/signin.page').then((m) => m.SigninPage),
  },
  {
    path: 'login/verify-auth',
    loadComponent: () => import('./pages/login/verify-auth/verify-auth.page').then((m) => m.VerifyAuthPage),
  },
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: '/login',
  },
];
