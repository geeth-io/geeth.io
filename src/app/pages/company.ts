import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { about } from '../about.ts';
import { ABOUT, COMPANY, SITES } from '../company.ts';
import { Icon } from '../parts/icon.ts';

@Component({
  selector: 'gio-company',
  imports: [Icon, RouterLink],
  template: `
    <section class="gt-page-hero"><div class="gt-container"><span class="gt-eyebrow">Company</span><h1>GEETH, from Waukesha</h1><p class="gt-lead">{{ text }}</p></div></section>
    <section class="gt-section"><div class="gt-container">
      <div class="gt-section-head"><span class="gt-kicker">What we do</span><h2>People first, then software</h2></div>
      <div class="gt-grid gt-three">
        @for (one of work; track one[1]) { <div class="gt-card gt-fly"><gio-icon class="gt-icon" [name]="one[0]" /><h3>{{ one[1] }}</h3><p>{{ one[2] }}</p></div> }
      </div>
    </div></section>
    <section class="gt-section gt-soft"><div class="gt-container">
      <div class="gt-section-head"><span class="gt-kicker">Websites</span><h2>One family</h2></div>
      <div class="gt-grid gt-three">
        @for (site of sites; track site.name) {
          @if (site.url && !site.here) { <a class="gt-card gt-fly" [href]="site.url"><gio-icon class="gt-icon" [name]="site.icon" /><h3>{{ site.name }}</h3><p>{{ site.says }}</p></a> }
          @else { <div class="gt-card gt-fly"><gio-icon class="gt-icon" [name]="site.icon" /><h3>{{ site.name }}</h3><p>{{ site.says }}</p></div> }
        }
      </div>
    </div></section>
    <section class="gt-section" id="contact"><div class="gt-container gt-split">
      <div><h2>Write, call or visit</h2><p>Tell us what you work with today and what gets in your way. A few lines are enough.</p><p>Or look first at <a routerLink="/erp">the ERP</a>, <a routerLink="/maya">Maya</a> and <a routerLink="/" fragment="try">the samples to try</a>.</p></div>
      <address class="gt-card">{{ company.legalName }}<br />{{ company.street }}<br />{{ company.city }}, {{ company.region }} {{ company.postalCode }}, {{ company.countryName }}<br /><br />
        <a [href]="'mailto:' + company.email">{{ company.email }}</a><br /><a [href]="'tel:' + company.phoneLink">{{ company.phone }}</a></address>
    </div></section>
  `,
})
export class Company {
  protected readonly company = COMPANY;
  protected readonly sites = SITES;
  protected readonly text = ABOUT;
  protected readonly work = [
    ['handshake', 'Business and technology consulting', 'We look at how work really runs, and what should change before any software is bought.'],
    ['recruitment', 'Recruitment', 'We connect businesses with experienced professionals, for a project or for good.'],
    ['code', 'Software engineering', 'We build and look after software, our own products included.'],
  ] as const;

  constructor() {
    about('Company: Geeth LLC, Waukesha, Wisconsin | GEETH IO', 'Geeth LLC makes GEETH IO. Business and technology consulting, recruitment and software engineering from Waukesha, Wisconsin. Address and contact.', 'company/', { crumbs: [['Company', 'company/']], type: 'AboutPage' });
  }
}
