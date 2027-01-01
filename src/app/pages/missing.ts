import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { about } from '../about.ts';

@Component({
  selector: 'gio-missing',
  imports: [RouterLink],
  template: `
    <section class="gt-page-hero"><div class="gt-container"><span class="gt-eyebrow">404</span><h1>This page is not in the book</h1><p class="gt-lead">The address may be old or mistyped. These pages are still here.</p>
      <div class="gt-btns"><a class="gt-btn gt-primary" routerLink="/">Home</a><a class="gt-btn gt-ghost" routerLink="/erp">ERP</a><a class="gt-btn gt-ghost" routerLink="/maya">Maya</a><a class="gt-btn gt-ghost" routerLink="/blog">Blog</a></div></div></section>
  `,
})
export class Missing {
  constructor() {
    about('Page not found | GEETH IO', 'There is no page at this address on the website of GEETH IO.', '404/', { hidden: true });
  }
}
