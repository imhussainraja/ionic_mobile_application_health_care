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
    path: '',
    loadComponent: () => import('./layouts/app-layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      {
        path: 'home',
        loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage),
        data: {
          title: 'NEXUSPRO Dashboard',
        },
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
        data: {
          title: 'Profile',
          description: 'Manage your account settings.',
        },
      },
      {
        path: 'test-rate-calculator',
        loadComponent: () => import('./pages/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
        data: {
          title: 'Test Rate Calculator',
          description: 'Estimate costs and fees.',
        },
      },
      {
        path: 'test-menu',
        loadComponent: () => import('./pages/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
        data: {
          title: 'Test Menu',
          description: 'Browse available health tests.',
        },
      },
      {
        path: 'my-reports',
        loadComponent: () => import('./pages/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
        data: {
          title: 'My Reports',
          description: 'Access your test results.',
        },
      },
      {
        path: 'patient-profiles',
        loadComponent: () => import('./pages/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
        data: {
          title: 'Patient Profiles',
          description: 'Manage patient account details.',
        },
      },
    ],
  },
  {
    path: '**',
    redirectTo: '/login',
  },
];
