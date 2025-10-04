import { Routes } from '@angular/router';
import { authGuard, permissionGuard } from '@abp/ng.core';

export const DEPARTMENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => {
      return import('./components/department.component').then(c => c.DepartmentComponent);
    },
    canActivate: [authGuard, permissionGuard],
  },
];
