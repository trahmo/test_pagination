import { Routes } from '@angular/router';
import { authGuard, permissionGuard } from '@abp/ng.core';

export const FINANCE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => {
      return import('./components/finance.component').then(c => c.FinanceComponent);
    },
    canActivate: [authGuard, permissionGuard],
  },
];
