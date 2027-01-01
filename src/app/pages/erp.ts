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
    <section class="gt-page-hero"><div class="gt-container gt-split">
      <div><span class="gt-eyebrow">ERP</span><h1>One core, eight parts</h1><p class="gt-lead">Something happens once in your business. It should be written down once, too.</p>
        <div class="gt-btns"><a class="gt-btn gt-primary" [href]="demo">Ask for a demo</a><a class="gt-btn gt-ghost" routerLink="/switch">Coming from another system?</a></div></div>
      <img class="closed" src="/book-phone.webp" alt="A pop-up book standing open as a star, with a part of the business between every two pages" width="780" height="900">
    </div></section>

    @for (group of groups; track group.state) {
      <section class="gt-section" [class.gt-soft]="$odd"><div class="gt-container">
        <div class="gt-section-head"><span class="gt-kicker">{{ states[group.state].label }}</span><h2>{{ group.title }}</h2><p>{{ states[group.state].says }}</p></div>
        <div class="gt-bento">
          @for (area of group.areas; track area.slug) {
            <a class="gt-card gt-glow gt-fly" [class.gt-wide]="group.areas.length === 1 || $index % 4 === 0" [routerLink]="['/erp', area.slug]">
              <gio-icon class="gt-icon" [name]="area.icon" /><h3>{{ area.name }}</h3><p>{{ area.says }}</p>
              @if (area.today.length) { <ul class="gt-checks">@for (one of area.today.slice(0, 2); track one) { <li>{{ one }}</li> }</ul> }
              <span class="gt-more">{{ area.name }} in detail</span>
            </a>
          }
        </div>
      </div></section>
    }

    <section class="gt-section"><div class="gt-narrow">
      <h2>Questions</h2>
      <div class="gt-accordion">@for (one of questions; track one[0]) { <details><summary>{{ one[0] }}</summary><p>{{ one[1] }}</p></details> }</div>
    </div></section>
    <section class="gt-cta-band"><div class="gt-container"><h2>Which part would help you first?</h2><p class="gt-lead">Tell us about one piece of work, and we show you how it would run.</p><div class="gt-btns"><a class="gt-btn gt-primary" [href]="demo">Ask for a demo</a></div></div></section>
  `,
})
export class Erp {
  protected readonly demo = DEMO;
  protected readonly areas = AREAS;
  protected readonly states = STATES;
  protected readonly questions = QUESTIONS;
  protected readonly groups = ([['preview', 'You can use this today'], ['building', 'Partly there, and growing'], ['planned', 'On the drawing board']] as [State, string][])
    .map(([state, title]) => ({ state, title, areas: AREAS.filter((one) => one.state === state) }));

  constructor() {
    about('ERP software: finance, payroll, HR, supply chain | GEETH IO', 'The eight parts of GEETH IO ERP: finance, accounting, payroll, HRMS, supply chain, customers, projects and DevOps. What works now, and what is next.', 'erp/', { crumbs: [['ERP', 'erp/']], questions: QUESTIONS, type: 'CollectionPage' });
  }
}
