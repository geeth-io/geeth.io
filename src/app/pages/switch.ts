import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { about } from '../about.ts';
import { DEMO } from '../company.ts';
import { area, MOVES, NOT_AFFILIATED, STATES } from '../erp.ts';
import { Icon } from '../parts/icon.ts';

@Component({
  selector: 'gio-switch',
  imports: [Icon, RouterLink],
  template: `
    <section class="gt-page-hero"><div class="gt-container">
      <span class="gt-eyebrow">Switch</span><h1>Coming from another system</h1>
      <p class="gt-lead">You know Oracle, Zoho or ServiceNow. Here is where the same work lives in GEETH IO, whether it is ready, and what to look at before you move.</p>
      <div class="gt-btns"><a class="gt-btn gt-primary" [href]="demo">Ask for an honest check</a><a class="gt-btn gt-ghost" routerLink="/blog/leaving-an-old-erp">How to leave an old ERP</a></div>
    </div></section>
    <section class="gt-section"><div class="gt-container">
      <div class="gt-grid gt-two">
        @for (move of moves; track move.from) {
          <article class="gt-card gt-fly">
            <h2 class="small">{{ move.from }}</h2>
            <p>{{ move.often }}.</p>
            <p><strong>Look at first:</strong> {{ move.look }}.</p>
            <ul class="links">@for (one of move.areas; track one.slug) { <li><a [routerLink]="['/erp', one.slug]"><gio-icon [name]="one.icon" />{{ one.name }}</a> <span class="gt-note">{{ states[one.state].label }}</span></li> }</ul>
          </article>
        }
      </div>
      <p class="gt-note">{{ note }}</p>
    </div></section>
    <section class="gt-section gt-soft"><div class="gt-container">
      <div class="gt-section-head"><span class="gt-kicker">When to wait</span><h2>We may not be the right choice yet</h2></div>
      <ul class="plans">
        <li>You run a warehouse with scanners and need it to work next month: our <a routerLink="/erp/supply-chain">supply chain part</a> is planned, not built.</li>
        <li>You need payroll taxes filed for you: payslips work for India today, and filing is not included.</li>
        <li>Your auditors ask for a certified system: talk to us before you plan a move.</li>
      </ul>
    </div></section>
    <section class="gt-cta-band"><div class="gt-container"><h2>Not sure whether to move at all?</h2><p class="gt-lead">GEETH Consulting also helps companies to get more out of the system they have.</p><div class="gt-btns"><a class="gt-btn gt-primary" [href]="demo">Write to us</a></div></div></section>
  `,
})
export class Switch {
  protected readonly demo = DEMO;
  protected readonly states = STATES;
  protected readonly note = NOT_AFFILIATED;
  protected readonly moves = MOVES.map((one) => ({ ...one, areas: one.slugs.map(area) }));

  constructor() {
    about('Switch from Oracle, SAP, Zoho or ServiceNow | GEETH IO', 'Where the work you do in Oracle, SAP, Zoho, ServiceNow, NetSuite or QuickBooks lives in GEETH IO, what is ready, and what to check before you move.', 'switch/', { crumbs: [['Switch', 'switch/']] });
  }
}
