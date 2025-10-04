import { inject, provideAppInitializer } from '@angular/core';
import { ABP, RoutesService } from '@abp/ng.core';
import { EMPLYEE_BASE_ROUTES } from './emplyee-base.routes';

export const EMPLYEES_EMPLYEE_ROUTE_PROVIDER = [
  provideAppInitializer(() => {
    configureRoutes();
  }),
];

function configureRoutes() {
  const routesService = inject(RoutesService);
  const routes: ABP.Route[] = [...EMPLYEE_BASE_ROUTES];
  routesService.add(routes);
}
