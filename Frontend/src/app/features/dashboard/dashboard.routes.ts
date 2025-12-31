import { Routes } from '@angular/router';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./dashboard-main/dashboard-main.component').then(m => m.DashboardMainComponent)
  },
  {
    path: 'properties',
    loadComponent: () => import('./property-management/property-management.component').then(m => m.PropertyManagementComponent)
  },
  {
    path: 'properties/new',
    loadComponent: () => import('./property-form/property-form.component').then(m => m.PropertyFormComponent)
  },
  {
    path: 'properties/:id/edit',
    loadComponent: () => import('./property-form/property-form.component').then(m => m.PropertyFormComponent)
  },
  {
    path: 'profile',
    loadComponent: () => import('./profile/profile.component').then(m => m.ProfileComponent)
  }
];