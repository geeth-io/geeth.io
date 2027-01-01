import { ViewportScroller } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, DOCUMENT, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { COMPANY, DEMO, SITES } from './company.ts';
import { AREAS, NOT_AFFILIATED } from './erp.ts';

@Component({
  selector: 'gio-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <a class="gt-skip" href="#content" (click)="skip($event)">Skip to content</a>
    <header class="gt-navbar top">
      <div class="gt-container">
        <a class="gt-navbar-brand" routerLink="/"><img src="favicon.svg" alt="" width="32" height="32" />GEETH IO</a>
        <nav aria-label="Main">
          @for (link of links; track link[1]) { <a [routerLink]="link[1]" routerLinkActive="here" ariaCurrentWhenActive="page">{{ link[0] }}</a> }
          <a routerLink="/" fragment="try">Try it</a>
        </nav>
        <geeth-seo label="SEO"></geeth-seo>
        <gt-theme theme="geeth" mode="dark" font-folder="typefaces/"></gt-theme>
      </div>
    </header>
    <main id="content" tabindex="-1"><router-outlet /></main>
    <footer class="gt-section gt-soft bottom">
      <div class="gt-container">
        <div>
          <a class="name" routerLink="/">GEETH IO</a>
          <p>ERP, and Maya to shape it.</p>
          <address>{{ company.legalName }}<br />{{ company.street }}<br />{{ company.city }}, {{ company.region }} {{ company.postalCode }}, {{ company.countryName }}<br />
            <a [href]="'mailto:' + company.email">{{ company.email }}</a><br /><a [href]="'tel:' + company.phoneLink">{{ company.phone }}</a></address>
        </div>
        <nav aria-label="ERP"><h2>ERP</h2>@for (area of areas; track area.slug) { <a [routerLink]="['/erp', area.slug]">{{ area.name }}</a> }</nav>
        <nav aria-label="This website"><h2>GEETH IO</h2>
          @for (link of links; track link[1]) { <a [routerLink]="link[1]">{{ link[0] }}</a> }
          <a routerLink="/company">Company</a><a [href]="demo">Ask for a demo</a>
        </nav>
        <nav aria-label="The company’s websites"><h2>{{ company.brand }}</h2>
          @for (site of sites; track site.name) { <a [href]="site.url">{{ site.name }}</a> }
          <a href="blog/feed.xml">RSS</a><a href="licences.txt">Licences</a>
        </nav>
        <p class="rights">© 2026 Geeth LLC. All rights reserved. {{ note }}</p>
      </div>
    </footer>
  `,
})
export class App {
  protected readonly links = [['ERP', '/erp'], ['Maya', '/maya'], ['Switch', '/switch'], ['Blog', '/blog']] as const;
  protected readonly company = COMPANY;
  protected readonly demo = DEMO;
  protected readonly note = NOT_AFFILIATED;
  protected readonly areas = AREAS;
  protected readonly sites = SITES.filter((one) => one.url && !one.here);
  private readonly page = inject(DOCUMENT);

  constructor() {
    // Headings that a link leads to stay below the bar at the top.
    inject(ViewportScroller).setOffset(() => [0, (this.page.querySelector<HTMLElement>('.top')?.offsetHeight ?? 70) + 20]);
  }

  protected skip(event: Event): void {
    event.preventDefault();
    const content = this.page.getElementById('content');
    content?.focus();
    content?.scrollIntoView();
  }
}
