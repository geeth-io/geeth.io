import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { about } from '../about.ts';

@Component({
  selector: 'gio-missing',
  imports: [RouterLink],
  template: `
    <section class="g-page-hero"><div class="g-container"><span class="g-eyebrow">404</span><h1>This page is not in the book</h1><p class="g-lead">The address may be old or mistyped. These pages are still here.</p>
      <div class="g-btns"><a class="g-btn g-primary" routerLink="/">Home</a><a class="g-btn g-ghost" routerLink="/erp">ERP</a><a class="g-btn g-ghost" routerLink="/maya">Maya</a><a class="g-btn g-ghost" routerLink="/blog">Blog</a></div></div></section>
  `,
})
export class Missing {
  constructor() {
    about('Page not found | GEETH IO', 'There is no page at this address on the website of GEETH IO.', '404/', { hidden: true });
  }
}
