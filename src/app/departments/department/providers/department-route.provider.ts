import { inject, provideAppInitializer } from '@angular/core';
import { ABP, RoutesService } from '@abp/ng.core';
import { DEPARTMENT_BASE_ROUTES } from './department-base.routes';

export const DEPARTMENTS_DEPARTMENT_ROUTE_PROVIDER = [
  provideAppInitializer(() => {
    configureRoutes();
  }),
];

function configureRoutes() {
  const routesService = inject(RoutesService);
  const routes: ABP.Route[] = [...DEPARTMENT_BASE_ROUTES];
  routesService.add(routes);
}
