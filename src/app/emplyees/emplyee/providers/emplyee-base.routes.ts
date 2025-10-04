import { ABP, eLayoutType } from '@abp/ng.core';

export const EMPLYEE_BASE_ROUTES: ABP.Route[] = [
  {
    path: '/emplyees',
    iconClass: 'fas fa-file-alt',
    name: '::Menu:Emplyees',
    layout: eLayoutType.application,
    requiredPolicy: 'AbpRahmo.Emplyees',
    breadcrumbText: '::Emplyees',
  },
];
