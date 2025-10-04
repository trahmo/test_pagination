import { ABP, eLayoutType } from '@abp/ng.core';

export const FINANCE_BASE_ROUTES: ABP.Route[] = [
  {
    path: '/finances',
    iconClass: 'fas fa-file-alt',
    name: '::Menu:Finances',
    layout: eLayoutType.application,
    requiredPolicy: 'AbpRahmo.Finances',
    breadcrumbText: '::Finances',
  },
];
