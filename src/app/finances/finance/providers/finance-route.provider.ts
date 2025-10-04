import { inject, provideAppInitializer } from '@angular/core';
import { ABP, RoutesService } from '@abp/ng.core';
import { FINANCE_BASE_ROUTES } from './finance-base.routes';

export const FINANCES_FINANCE_ROUTE_PROVIDER = [
  provideAppInitializer(() => {
    configureRoutes();
  }),
];

function configureRoutes() {
  const routesService = inject(RoutesService);
  const routes: ABP.Route[] = [...FINANCE_BASE_ROUTES];
  routesService.add(routes);
}
