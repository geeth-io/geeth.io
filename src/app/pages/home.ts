import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { about } from '../about.ts';
import { dateOf, minutesOf, POSTS } from '../blog/posts.ts';
import { COMPANY, DEMO, SITES } from '../company.ts';
import { AREAS, STATES } from '../erp.ts';
import { Icon } from '../parts/icon.ts';
import { Playground } from '../parts/playground.ts';
import { Ripple } from '../parts/ripple.ts';
import { Sample } from '../parts/sample.ts';
import { Book, type Chapter } from '../parts/book.ts';

const CHAPTERS: Chapter[] = [
  { kicker: 'ERP and app platform', title: 'Your whole business, in one book', text: 'Finance, payroll, people and supply chain, written into one record. And Maya, to shape the pages by drag and drop.', links: [{ name: 'Ask for a demo', url: DEMO }, { name: 'See the ERP', path: '/erp' }] },
  { kicker: 'Loose pages', title: 'Every team keeps its own notes', text: 'Books here, stock there, holidays in a spreadsheet. Each one works. Together they make people type everything twice.' },
  { kicker: 'Finance and accounting', title: 'First, the numbers agree', text: 'A receipt, a bank line and an invoice belong together. What happened is recorded once, and the books are built from it.' },
  { kicker: 'Payroll and people', title: 'A page for every person', text: 'Hours and leave belong to one record of each person, and a payslip shows how its number came about. Parts of this work today.' },
  { kicker: 'Supply chain', title: 'Goods, from order to door', text: 'From the order to the shelf to the customer, with the bill checked before it is paid. This part is planned.' },
  { kicker: 'Customers, projects, DevOps', title: 'Work passes from hand to hand', text: 'A request becomes a task, and the task becomes a release. These parts are in development.' },
  { kicker: 'Maya, powered by Geeth.AI', title: 'A blank page, for what is yours', text: 'Drag a table, a chart or a form to where you need it. An assistant that knows the context you work in is being built in.', links: [{ name: 'Meet Maya', path: '/maya' }] },
  { kicker: 'One spine', title: 'One record. Every part around it.', text: 'Start with the part that hurts the most, and add the next one when you are ready.', links: [{ name: 'Ask for a demo', url: DEMO }, { name: 'Coming from another system?', path: '/switch' }] },
];

@Component({
  selector: 'gio-home',
  imports: [Book, Icon, Playground, Ripple, RouterLink, Sample],
  template: `
    <gio-book [chapters]="chapters" />

    <section class="gt-section leaf" id="record">
      <div class="gt-container">
        <div class="gt-section-head gt-fly"><span class="gt-kicker">One record</span><h2>Write it once. Watch where it goes.</h2><p>Choose something that happens in a company. This is how the parts are designed to work together, and each card says how far that part is.</p></div>
        <gio-ripple />
      </div>
    </section>

    <section class="gt-section gt-soft" id="parts">
      <div class="gt-container">
        <div class="gt-section-head"><span class="gt-kicker">The ERP</span><h2>Eight parts, one record</h2><p>We say plainly what works today, what is being built and what is still a plan.</p></div>
        <div class="gt-grid gt-three areas">
          @for (area of areas; track area.slug) {
            <a class="gt-card gt-glow gt-fly" [routerLink]="['/erp', area.slug]">
              <gio-icon class="gt-icon" [name]="area.icon" />
              <h3>{{ area.name }}</h3>
              <p>{{ area.says }}</p>
              <span class="gt-status" [class.gt-available]="area.state === 'preview'">{{ states[area.state].label }}</span>
            </a>
          }
          <a class="gt-card gt-glow gt-fly own" routerLink="/maya">
            <gio-icon class="gt-icon" name="blocks" />
            <h3>Something of your own</h3>
            <p>Build the page that no ERP has, in Maya.</p>
            <span class="gt-more">Meet Maya</span>
          </a>
        </div>
      </div>
    </section>

    <section class="gt-section leaf" id="try">
      <div class="gt-container">
        <div class="gt-section-head gt-fly"><span class="gt-kicker">Try it</span><h2>Put your hands on it</h2><p>Small working samples, with made-up data. They run in your browser and send nothing.</p></div>
        <gio-playground />
      </div>
    </section>

    <section class="gt-section gt-soft" id="maya">
      <div class="gt-container">
        <div class="gt-section-head gt-fly"><span class="gt-kicker">Maya</span><h2>A whole app is one description</h2><p>Pages, menus, forms and the rules between them are written down in one JSON structure. The builder edits it, and the app is drawn from it. <a routerLink="/maya">How Maya works</a></p></div>
        <ol class="flow">@for (one of maya; track one[0]) { <li class="gt-card gt-fly"><b>{{ $index + 1 }}</b><h3>{{ one[0] }}</h3><p>{{ one[1] }}</p></li> }</ol>
      </div>
    </section>

    <section class="gt-section leaf">
      <div class="gt-container gt-split">
        <gio-sample class="gt-fly gt-from-left" area="devops" title="Guided setup" />
        <div class="gt-fly gt-from-right"><span class="gt-kicker">DevOps, in development</span><h2>Online in five guided steps</h2>
          <p>Choose a cloud, connect your keys, pick a plan, check the cost, launch. The app runs in your own Amazon Web Services account.</p>
          <p><a class="gt-btn gt-outline" routerLink="/erp/devops">See DevOps</a></p></div>
      </div>
    </section>

    <section class="gt-section gt-soft">
      <div class="gt-container">
        <div class="gt-section-head"><span class="gt-kicker">How we start</span><h2>Four steps, and you can stop after each</h2></div>
        <div class="gt-pile">
          @for (step of steps; track step[0]; let i = $index) { <article class="gt-card step"><b>{{ i + 1 }}</b><div><h3>{{ step[0] }}</h3><p>{{ step[1] }}</p></div></article> }
        </div>
      </div>
    </section>

    <section class="gt-section">
      <div class="gt-container">
        <div class="gt-section-head"><span class="gt-kicker">Blog</span><h2>Worth knowing before you buy an ERP</h2><p><a routerLink="/blog">All posts</a></p></div>
        <div class="gt-reel" tabindex="0" role="group" aria-label="Posts">
          @for (post of posts; track post.slug) {
            <a class="gt-card" [routerLink]="['/blog', post.slug]"><gio-icon class="gt-icon" [name]="post.icon" /><h3>{{ post.title }}</h3><p>{{ post.description }}</p><span class="gt-note">{{ date(post) }} · {{ minutes(post) }} min</span></a>
          }
        </div>
      </div>
    </section>

    <section class="gt-section gt-soft">
      <div class="gt-container">
        <div class="gt-section-head"><span class="gt-kicker">{{ company.brand }}</span><h2>The family around it</h2><p>GEETH IO is made by Geeth LLC in Waukesha, Wisconsin. <a routerLink="/company">About the company</a></p></div>
        <div class="gt-grid gt-three family">
          @for (site of family; track site.name) {
            @if (site.url) { <a class="gt-card gt-fly" [href]="site.url"><gio-icon class="gt-icon" [name]="site.icon" /><h3>{{ site.name }}</h3><p>{{ site.says }}</p></a> }
            @else { <div class="gt-card gt-fly"><gio-icon class="gt-icon" [name]="site.icon" /><h3>{{ site.name }}</h3><p>{{ site.says }}</p></div> }
          }
        </div>
      </div>
    </section>

    <section class="gt-cta-band"><div class="gt-container"><h2>Show us the spreadsheet you want to get rid of</h2><p class="gt-lead">We look at it together, and you see what GEETH IO can do with it today.</p><div class="gt-btns"><a class="gt-btn gt-primary" [href]="demo">Ask for a demo</a><a class="gt-btn gt-ghost" [href]="'tel:' + company.phoneLink">{{ company.phone }}</a></div></div></section>
  `,
})
export class Home {
  protected readonly chapters = CHAPTERS;
  protected readonly areas = AREAS;
  protected readonly states = STATES;
  protected readonly posts = POSTS;
  protected readonly date = dateOf;
  protected readonly minutes = minutesOf;
  protected readonly company = COMPANY;
  protected readonly demo = DEMO;
  protected readonly family = SITES.filter((one) => !one.here);
  protected readonly maya = [
    ['Describe', 'Sections and components are dragged into place, and their settings chosen.'],
    ['Draw', 'The same components draw the page in the builder and in the finished app.'],
    ['Dress', 'One choice of theme changes the whole app, or one layer of its parts.'],
    ['Connect', 'A list of fields becomes an API that the forms and tables read and write.'],
  ] as const;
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
