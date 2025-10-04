import { Routes } from '@angular/router';
import { authGuard, permissionGuard } from '@abp/ng.core';

export const EMPLYEE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => {
      return import('./components/emplyee.component').then(c => c.EmplyeeComponent);
    },
    canActivate: [authGuard, permissionGuard],
  },
];
