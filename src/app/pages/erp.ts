import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { about } from '../about.ts';
import { DEMO } from '../company.ts';
import { AREAS, STATES } from '../erp.ts';
import type { State } from '../erp.ts';
import { Icon } from '../parts/icon.ts';

const QUESTIONS: [string, string][] = [
  ['What is an ERP?', 'An ERP is one record of a business that every team works from. A sale, for example, is entered once, and the stock, the invoice and the books follow from it.'],
  ['Do I have to use all parts?', 'No. Each part works alone. What they share, such as customers and employees, is there from the start, so the next part fits when you add it.'],
  ['Is it finished?', 'No, and we say so. Finance is in preview. Payroll, HR, accounting, customers, projects and DevOps are in development, and some of their functions work today. Supply chain is planned.'],
  ['What does it cost?', 'There is no price list yet. In a demo we talk about what you need, and you get an offer for that.'],
];

@Component({
  selector: 'gio-erp',
  imports: [Icon, RouterLink],
  template: `
    <section class="g-page-hero"><div class="g-container g-split">
      <div><span class="g-eyebrow">ERP</span><h1>One core, eight parts</h1><p class="g-lead">Something happens once in your business. It should be written down once, too.</p>
        <div class="g-btns"><a class="g-btn g-primary" [href]="demo">Ask for a demo</a><a class="g-btn g-ghost" routerLink="/switch">Coming from another system?</a></div></div>
      <div class="g-orbit" aria-hidden="true"><b>Core</b><ul>@for (area of areas; track area.slug) { <li><span>{{ short(area.name) }}</span></li> }</ul></div>
    </div></section>

    @for (group of groups; track group.state) {
      <section class="g-section" [class.g-soft]="$odd"><div class="g-container">
        <div class="g-section-head"><span class="g-kicker">{{ states[group.state].label }}</span><h2>{{ group.title }}</h2><p>{{ states[group.state].says }}</p></div>
        <div class="g-bento">
          @for (area of group.areas; track area.slug) {
            <a class="g-card g-glow g-fly" [class.g-wide]="group.areas.length === 1 || $index % 4 === 0" [routerLink]="['/erp', area.slug]">
              <gio-icon class="g-icon" [name]="area.icon" /><h3>{{ area.name }}</h3><p>{{ area.says }}</p>
              @if (area.today.length) { <ul class="g-checks">@for (one of area.today.slice(0, 2); track one) { <li>{{ one }}</li> }</ul> }
              <span class="g-more">{{ area.name }} in detail</span>
            </a>
          }
        </div>
      </div></section>
    }

    <section class="g-section"><div class="g-narrow">
      <h2>Questions</h2>
      <div class="g-accordion">@for (one of questions; track one[0]) { <details><summary>{{ one[0] }}</summary><p>{{ one[1] }}</p></details> }</div>
    </div></section>
    <section class="g-cta-band"><div class="g-container"><h2>Which part would help you first?</h2><p class="g-lead">Tell us about one piece of work, and we show you how it would run.</p><div class="g-btns"><a class="g-btn g-primary" [href]="demo">Ask for a demo</a></div></div></section>
  `,
})
export class Erp {
  protected readonly demo = DEMO;
  protected readonly areas = AREAS;
  protected readonly states = STATES;
  protected readonly questions = QUESTIONS;
  protected readonly groups = ([['preview', 'You can use this today'], ['building', 'Partly there, and growing'], ['planned', 'On the drawing board']] as [State, string][])
    .map(([state, title]) => ({ state, title, areas: AREAS.filter((one) => one.state === state) }));
  protected readonly short = (name: string) => ({ 'Customers and service': 'Customers', 'Project management': 'Projects' })[name] ?? name;

  constructor() {
    about('ERP software: finance, payroll, HR, supply chain | GEETH IO', 'The eight parts of GEETH IO ERP: finance, accounting, payroll, HRMS, supply chain, customers, projects and DevOps. What works now, and what is next.', 'erp/', { crumbs: [['ERP', 'erp/']], questions: QUESTIONS, type: 'CollectionPage' });
  }
}
