import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { about } from '../about.ts';
import { POSTS } from '../blog/posts.ts';
import { DEMO } from '../company.ts';
import { area, AREAS, STATES } from '../erp.ts';
import type { SceneName } from '../parts/popup.ts';
import { Spread } from '../parts/book.ts';
import { Icon } from '../parts/icon.ts';
import { Receipt } from '../parts/receipt.ts';
import { Sample } from '../parts/sample.ts';
import { Timesheet } from '../parts/timesheet.ts';

/** The page of one part of the ERP. Its words are in erp.ts. */
@Component({
  selector: 'gio-area',
  imports: [Icon, Receipt, RouterLink, Sample, Spread, Timesheet],
  template: `
    <section class="g-page-hero"><div class="g-container g-split">
      <div>
        <nav class="g-crumbs" aria-label="Breadcrumb"><ol><li><a routerLink="/">Home</a></li><li><a routerLink="/erp">ERP</a></li><li aria-current="page">{{ one.name }}</li></ol></nav>
        <span class="g-eyebrow">{{ state.label }}</span>
        <h1>{{ one.name }}</h1><p class="g-lead">{{ one.lead }}</p>
        <div class="g-btns"><a class="g-btn g-primary" [href]="demo">Ask for a demo</a></div>
      </div>
      <gio-spread [scene]="one.slug" [label]="'A pop-up page of the book: ' + one.name" />
    </div></section>

    <section class="g-section"><div class="g-container">
      <div class="g-section-head"><span class="g-kicker">{{ state.label }}</span><h2>Today, and next</h2><p>{{ state.says }}</p></div>
      <div class="g-grid g-two">
        <div class="g-card g-fly"><h3>Works today</h3>
          @if (one.today.length) { <ul class="g-checks">@for (item of one.today; track item) { <li>{{ item }}</li> }</ul> }
          @else { <div class="g-empty"><p>Nothing yet. This part is planned.</p></div> }
        </div>
        <div class="g-card g-fly"><h3>Comes next</h3><ul class="plans">@for (item of one.next; track item) { <li>{{ item }}</li> }</ul></div>
      </div>
    </div></section>

    @if (one.slug === 'finance' || one.slug === 'hrms') {
      <section class="g-section leaf" id="try"><div class="g-container">
        @if (one.slug === 'finance') {
          <div class="g-section-head"><span class="g-kicker">Try it</span><h2>A receipt, step by step</h2><p>A sample of the path from a photo to a matched payment. <a routerLink="/" fragment="try">More to try</a></p></div>
          <gio-receipt />
        } @else {
          <div class="g-section-head"><span class="g-kicker">Try it</span><h2>A week on a timesheet</h2><p>A sample of a timesheet and its approval. <a routerLink="/" fragment="try">More to try</a></p></div>
          <gio-timesheet />
        }
      </div></section>
    }

    <section class="g-section g-soft"><div class="g-container">
      <div class="g-section-head"><span class="g-kicker">The whole way</span><h2>{{ one.flow.title }}</h2><p>This is the path we build toward. The list above says which steps work today.</p></div>
      <gio-sample class="g-fly" [area]="one.slug" [title]="one.name" />
      <ol class="flow">@for (step of one.flow.steps; track step[0]) { <li class="g-card g-fly"><b>{{ $index + 1 }}</b><h3>{{ step[0] }}</h3><p>{{ step[1] }}</p></li> }</ol>
    </div></section>

    <section class="g-section"><div class="g-container">
      <div class="g-section-head"><span class="g-kicker">One record</span><h2>What it shares</h2></div>
      <div class="g-grid g-three">
        @for (other of shares; track other.area.slug) { <a class="g-card g-glow g-fly" [routerLink]="['/erp', other.area.slug]"><gio-icon class="g-icon" [name]="other.area.icon" /><h3>{{ other.area.name }}</h3><p>{{ other.says }}.</p></a> }
      </div>
    </div></section>

    @if (posts.length) {
      <section class="g-section"><div class="g-container">
        <h2>Worth reading</h2>
        <div class="g-grid g-three">@for (post of posts; track post.slug) { <a class="g-card g-fly" [routerLink]="['/blog', post.slug]"><gio-icon class="g-icon" [name]="post.icon" /><h3>{{ post.title }}</h3><p>{{ post.description }}</p></a> }</div>
      </div></section>
    }

    <section class="g-section g-soft"><div class="g-narrow">
      <h2>Questions</h2>
      <div class="g-accordion">@for (q of one.questions; track q[0]) { <details><summary>{{ q[0] }}</summary><p>{{ q[1] }}</p></details> }</div>
      <p class="turn"><a [routerLink]="['/erp', next.slug]">Next: {{ next.name }}</a></p>
    </div></section>
  `,
})
export class AreaPage {
  protected readonly one = area(inject(ActivatedRoute).snapshot.data['slug'] as string) as ReturnType<typeof area> & { slug: SceneName };
  protected readonly state = STATES[this.one.state];
  protected readonly demo = DEMO;
  protected readonly posts = POSTS.filter((post) => post.parts.includes(this.one.slug));
  protected readonly shares = this.one.shares.map(([slug, says]) => ({ area: area(slug), says }));
  protected readonly next = AREAS[(AREAS.indexOf(this.one) + 1) % AREAS.length]!;

  constructor() {
    const { slug, name, title, description, questions } = this.one, path = `erp/${slug}/`;
    about(`${title} | GEETH IO`, description, path, { crumbs: [['ERP', 'erp/'], [name, path]], questions, offers: { name: `GEETH IO ${name}`, description } });
  }
}
