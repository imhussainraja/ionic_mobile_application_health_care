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
          title: 'NEXUSPRO',
          headerAction: 'menu',
        },
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile.page').then((m) => m.ProfilePage),
        data: {
          title: 'Patient Profiles',
          headerAction: 'back',
          description: 'Manage patient account details.',
        },
      },
      {
        path: 'test-rate-calculator',
        loadComponent: () => import('./pages/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
        data: {
          title: 'Test Rate Calculator',
          headerAction: 'back',
          description: 'Estimate costs and fees.',
        },
      },
      {
        path: 'test-menu',
        loadComponent: () => import('./pages/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
        data: {
          title: 'Test Menu',
          headerAction: 'back',
          description: 'Browse available health tests.',
        },
      },
      {
        path: 'my-reports/details',
        loadComponent: () => import('./pages/my-reports/reports-placeholder/reports-placeholder.page').then((m) => m.ReportsPlaceholderPage),
        data: {
          title: 'My Reports',
          headerAction: 'back',
        },
      },
      {
        path: 'my-reports/report-viewer',
        loadComponent: () => import('./pages/my-reports/report-viewer/report-viewer.page').then((m) => m.ReportViewerPage),
        data: {
          title: 'Report Viewer',
          headerAction: 'back',
        },
      },
      {
        path: 'my-reports',
        loadComponent: () => import('./pages/profile/profile.page').then((m) => m.ProfilePage),
        data: {
          title: 'My Reports',
          headerAction: 'back',
          description: 'Access your test results.',
        },
      },
      {
        path: 'patient-profiles',
        loadComponent: () => import('./pages/profile/profile.page').then((m) => m.ProfilePage),
        data: {
          title: 'Patient Profiles',
          headerAction: 'back',
          description: 'Manage patient account details.',
        },
      },
      {
        path: 'addresses',
        loadComponent: () => import('./pages/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
        data: {
          title: 'Addresses',
          headerAction: 'back',
          description: 'Manage saved patient addresses.',
        },
      },
      {
        path: 'customer-support',
        loadComponent: () => import('./pages/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
        data: {
          title: 'Customer Support',
          headerAction: 'back',
          description: 'Support options will be added in the next workflow.',
        },
      },
      {
        path: 'terms-services',
        loadComponent: () => import('./pages/placeholder/placeholder.page').then((m) => m.PlaceholderPage),
        data: {
          title: 'Terms & Services',
          headerAction: 'back',
          description: 'Terms and service details will be added in the next workflow.',
        },
      },
    ],
  },
  {
    path: '**',
    redirectTo: '/login',
  },
];
