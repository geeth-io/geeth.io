import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { about } from '../about.ts';
import { dateOf, minutesOf, POSTS } from '../blog/posts.ts';
import { COMPANY, DEMO, SITES } from '../company.ts';
import { AREAS, STATES } from '../erp.ts';
import { Builder } from '../parts/builder.ts';
import { Contexts } from '../parts/contexts.ts';
import { Icon } from '../parts/icon.ts';
import { Sample } from '../parts/sample.ts';
import { type Chapter, Voyage } from '../parts/voyage.ts';

const at = (...slugs: string[]) => slugs.map((slug) => AREAS.findIndex((one) => one.slug === slug));

const CHAPTERS: Chapter[] = [
  { kicker: 'ERP and app platform', title: 'Your whole business, in one orbit', text: 'Finance, payroll, people and supply chain around one core. And Maya, to shape it all by drag and drop.', links: [{ name: 'Ask for a demo', url: DEMO }, { name: 'See the ERP', path: '/erp' }] },
  { kicker: 'On the ground', title: 'Every team has its own system', text: 'Books here, stock there, holidays in a spreadsheet. Each one works. Together they make people type everything twice.', shows: [] },
  { kicker: 'Finance and accounting', title: 'First, the numbers agree', text: 'A receipt, a bank line and an invoice become one story. What happened is recorded once, and the books follow.', shows: at('finance', 'accounting') },
  { kicker: 'Payroll and people', title: 'Then, everyone is on board', text: 'Hours, contracts and leave are one record. A payslip shows how its number came about.', shows: at('payroll', 'hrms') },
  { kicker: 'Supply chain', title: 'Goods find their way', text: 'From the order to the shelf to the customer, with the bill checked before it is paid. This part is planned.', shows: at('supply-chain') },
  { kicker: 'Customers, projects, DevOps', title: 'Work moves without a meeting', text: 'A request becomes a task, the task becomes a release, and the customer hears about it.', shows: at('crm', 'projects', 'devops') },
  { kicker: 'Maya, powered by Geeth.AI', title: 'You steer it by hand', text: 'Drag a table, a chart or a form to where you need it. An assistant that knows the context you work in is being built in.', shows: [], links: [{ name: 'Meet Maya', path: '/maya' }] },
  { kicker: 'In orbit', title: 'One core. Every part around it.', text: 'Start with the part that hurts the most, and add the next one when you are ready.', shows: [0, 1, 2, 3, 4, 5, 6, 7], links: [{ name: 'Ask for a demo', url: DEMO }, { name: 'Coming from another system?', path: '/switch' }] },
];

@Component({
  selector: 'gio-home',
  imports: [Builder, Contexts, Icon, RouterLink, Sample, Voyage],
  template: `
    <gio-voyage [chapters]="chapters" [icons]="icons" />

    <section class="g-section" id="parts">
      <div class="g-container">
        <div class="g-section-head"><span class="g-kicker">The ERP</span><h2>Eight parts, one record</h2><p>We say plainly what works today, what is being built and what is still a plan.</p></div>
        <div class="g-grid g-three areas">
          @for (area of areas; track area.slug) {
            <a class="g-card g-glow g-fly" [routerLink]="['/erp', area.slug]">
              <gio-icon class="g-icon" [name]="area.icon" />
              <h3>{{ area.name }}</h3>
              <p>{{ area.says }}</p>
              <span class="g-status" [class.g-available]="area.state === 'preview'">{{ states[area.state].label }}</span>
            </a>
          }
          <a class="g-card g-glow g-fly own" routerLink="/maya">
            <gio-icon class="g-icon" name="blocks" />
            <h3>Something of your own</h3>
            <p>Build the page that no ERP has, in Maya.</p>
            <span class="g-more">Meet Maya</span>
          </a>
        </div>
      </div>
    </section>

    <section class="g-section g-soft">
      <div class="g-container g-split">
        <div class="g-fly g-from-left"><span class="g-kicker">Finance, in preview</span><h2>From a photo to a matched payment</h2>
          <p>Scan a receipt, check what was read, and let the bank statement confirm it. Nothing is saved before a person has seen it.</p>
          <p><a class="g-btn g-outline" routerLink="/erp/finance">See what Finance does today</a></p></div>
        <gio-sample class="g-fly g-from-right" area="finance" title="Transactions" />
      </div>
    </section>

    <section class="g-section" id="maya">
      <div class="g-container">
        <div class="g-section-head"><span class="g-kicker">Maya</span><h2>Move the parts yourself</h2><p>This is a small working model. In Maya, the same idea builds whole apps, with your data behind them.</p></div>
        <gio-builder />
      </div>
    </section>

    <section class="g-section g-soft" id="context">
      <div class="g-container">
        <div class="g-section-head"><span class="g-kicker">Context switch, in development</span><h2>An assistant that knows its place</h2><p>Month end needs other records than a customer call. Choose a context and see what is connected, and what stays out of reach.</p></div>
        <gio-contexts />
      </div>
    </section>

    <section class="g-section">
      <div class="g-container g-split">
        <gio-sample class="g-fly g-from-left" area="devops" title="Launch" />
        <div class="g-fly g-from-right"><span class="g-kicker">DevOps, in development</span><h2>Online in five guided steps</h2>
          <p>Choose a cloud, connect your keys, pick a plan, check the cost, launch. The app runs in your own Amazon Web Services account.</p>
          <p><a class="g-btn g-outline" routerLink="/erp/devops">See DevOps</a></p></div>
      </div>
    </section>

    <section class="g-section g-soft">
      <div class="g-container">
        <div class="g-section-head"><span class="g-kicker">How we start</span><h2>Four steps, and you can stop after each</h2></div>
        <div class="g-pile">
          @for (step of steps; track step[0]; let i = $index) { <article class="g-card step"><b>{{ i + 1 }}</b><div><h3>{{ step[0] }}</h3><p>{{ step[1] }}</p></div></article> }
        </div>
      </div>
    </section>

    <section class="g-section">
      <div class="g-container">
        <div class="g-section-head"><span class="g-kicker">Blog</span><h2>Worth knowing before you buy an ERP</h2><p><a routerLink="/blog">All posts</a></p></div>
        <div class="g-reel" tabindex="0" role="group" aria-label="Posts">
          @for (post of posts; track post.slug) {
            <a class="g-card" [routerLink]="['/blog', post.slug]"><gio-icon class="g-icon" [name]="post.icon" /><h3>{{ post.title }}</h3><p>{{ post.description }}</p><span class="g-note">{{ date(post) }} · {{ minutes(post) }} min</span></a>
          }
        </div>
      </div>
    </section>

    <section class="g-section g-soft">
      <div class="g-container">
        <div class="g-section-head"><span class="g-kicker">{{ company.brand }}</span><h2>The family around it</h2><p>GEETH IO is made by Geeth LLC in Milwaukee, Wisconsin. <a routerLink="/company">About the company</a></p></div>
        <div class="g-grid g-three">
          @for (site of family; track site.name) {
            @if (site.url) { <a class="g-card g-fly" [href]="site.url"><gio-icon class="g-icon" [name]="site.icon" /><h3>{{ site.name }}</h3><p>{{ site.says }}</p></a> }
            @else { <div class="g-card g-fly"><gio-icon class="g-icon" [name]="site.icon" /><h3>{{ site.name }}</h3><p>{{ site.says }}</p></div> }
          }
        </div>
      </div>
    </section>

    <section class="g-cta-band"><div class="g-container"><h2>Show us the spreadsheet you want to get rid of</h2><p class="g-lead">We look at it together, and you see what GEETH IO can do with it today.</p><div class="g-btns"><a class="g-btn g-primary" [href]="demo">Ask for a demo</a><a class="g-btn g-ghost" [href]="'tel:' + company.phoneLink">{{ company.phone }}</a></div></div></section>
  `,
})
export class Home {
  protected readonly chapters = CHAPTERS;
  protected readonly areas = AREAS;
  protected readonly icons = AREAS.map((one) => one.icon);
  protected readonly states = STATES;
  protected readonly posts = POSTS;
  protected readonly date = dateOf;
  protected readonly minutes = minutesOf;
  protected readonly company = COMPANY;
  protected readonly demo = DEMO;
  protected readonly family = SITES.filter((one) => !one.here);
  protected readonly steps = [
    ['Look', 'You show us one piece of work from start to end. We write down who touches it and what is typed twice.'],
    ['Try', 'We set up the part that helps the most with a copy of your data. You use it for two weeks beside your old way.'],
    ['Move', 'If it helps, we bring over your customers, products, people and open items, and check the totals with you.'],
    ['Grow', 'The next part joins when the first one runs. You can build your own pages in Maya at any time.'],
  ] as const;

  constructor() {
    about('GEETH IO | ERP and the Maya app platform', 'ERP for finance, payroll, HR and supply chain on one core, with Maya to build your own apps by drag and drop. See what works today.', '');
  }
}
