import type { ApplicationConfig } from '@angular/core';
import { provideClientHydration } from '@angular/platform-browser';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import type { Routes } from '@angular/router';

import { POSTS } from './blog/posts.ts';
import { AREAS } from './erp.ts';

const missing = async () => (await import('./pages/missing.ts')).Missing;

export const ROUTES: Routes = [
  { path: '', pathMatch: 'full', loadComponent: async () => (await import('./pages/home.ts')).Home },
  { path: 'erp', pathMatch: 'full', loadComponent: async () => (await import('./pages/erp.ts')).Erp },
  // One route for each part and each post, so that each is made ahead as its own page.
  ...AREAS.map(({ slug }) => ({ path: `erp/${slug}`, data: { slug }, loadComponent: async () => (await import('./pages/area.ts')).AreaPage })),
  { path: 'maya', loadComponent: async () => (await import('./pages/maya.ts')).Maya },
  { path: 'switch', loadComponent: async () => (await import('./pages/switch.ts')).Switch },
  { path: 'company', loadComponent: async () => (await import('./pages/company.ts')).Company },
  { path: 'blog', pathMatch: 'full', loadComponent: async () => (await import('./pages/blog.ts')).Blog },
  ...POSTS.map(({ slug }) => ({ path: `blog/${slug}`, data: { slug }, loadComponent: async () => (await import('./pages/post.ts')).BlogPost })),
  { path: '404', loadComponent: missing },
  { path: '**', loadComponent: missing },
];

export const CONFIG: ApplicationConfig = {
  providers: [
    provideRouter(ROUTES, withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })),
    provideClientHydration(),
  ],
};
