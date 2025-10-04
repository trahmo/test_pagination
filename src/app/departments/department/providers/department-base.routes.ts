import { ABP, eLayoutType } from '@abp/ng.core';

export const DEPARTMENT_BASE_ROUTES: ABP.Route[] = [
  {
    path: '/departments',
    iconClass: 'fas fa-file-alt',
    name: '::Menu:Departments',
    layout: eLayoutType.application,
    requiredPolicy: 'AbpRahmo.Departments',
    breadcrumbText: '::Departments',
  },
];
