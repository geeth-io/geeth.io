import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection } from '@angular/core';
import { PreloadAllModules, provideRouter, withPreloading } from '@angular/router';

import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { ApiHandlerService, GtConditionsEffects, GtPageConditionsEffects, pageReducer } from '@geeth-io/ultimate';
import { provideEffects } from '@ngrx/effects';
import { provideRouterStore, routerReducer } from '@ngrx/router-store';
import { provideStore } from '@ngrx/store';
import { provideStoreDevtools } from '@ngrx/store-devtools';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    provideClientHydration(withEventReplay()),
    provideStore({ 
      router: routerReducer,
      page: pageReducer,
    }),
    provideRouterStore(),
    provideEffects([ GtConditionsEffects, GtPageConditionsEffects ]),
    provideHttpClient(withFetch()),
    provideStoreDevtools(),
    ApiHandlerService,
  ]
};
