import { Routes } from '@angular/router';
import { AuthGuard } from '../../guards/auth.guard';

export const PROPERTY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./property-list/property-list.component').then(m => m.PropertyListComponent)
  },
  {
    path: 'add',
    loadComponent: () => import('./add-property/add-property.component').then(m => m.AddPropertyComponent),
    canActivate: [AuthGuard]
  },
  {
    path: 'buy',
    loadComponent: () => import('./buy-properties/buy-properties.component').then(m => m.BuyPropertiesComponent)
  },
  {
    path: 'sell',
    loadComponent: () => import('./sell-properties/sell-properties.component').then(m => m.SellPropertiesComponent)
  },
  {
    path: 'rent',
    loadComponent: () => import('./rent-properties/rent-properties.component').then(m => m.RentPropertiesComponent)
  },
  {
    path: ':id',
    loadComponent: () => import('./property-detail/property-detail.component').then(m => m.PropertyDetailComponent)
  }
];