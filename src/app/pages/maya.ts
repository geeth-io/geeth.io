import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { about } from '../about.ts';
import { DEMO } from '../company.ts';
import { Builder } from '../parts/builder.ts';
import { Contexts } from '../parts/contexts.ts';
import { Icon } from '../parts/icon.ts';

const QUESTIONS: [string, string][] = [
  ['Do I need to write code?', 'Not for pages, forms, lists and dashboards. A developer can write a special component, and everyone else can then drag it like the others.'],
  ['What is MCP?', 'The Model Context Protocol is an open standard that connects AI models with tools and data. We build on it, so that each part of the ERP can offer its actions to the assistant.'],
  ['Does the assistant change my data by itself?', 'No. In our design, it can read and suggest. Actions that change something wait until a person has confirmed them.'],
  ['Which AI is behind it?', 'Geeth.AI, our own AI product. It is in development and will have its own website.'],
];

@Component({
  selector: 'gio-maya',
  imports: [Builder, Contexts, Icon, RouterLink],
  template: `
    <section class="g-page-hero"><div class="g-container">
      <span class="g-eyebrow">Maya, powered by Geeth.AI</span><h1>Build the page your ERP is missing</h1>
      <p class="g-lead">Maya is one platform for apps, projects and releases. You put a page together by hand, and it runs on the same core as the ERP.</p>
      <div class="g-btns"><a class="g-btn g-primary" [href]="demo">Ask for a demo</a><a class="g-btn g-ghost" routerLink="/maya" fragment="context">See the context switch</a></div>
    </div></section>

    <section class="g-section"><div class="g-container">
      <div class="g-section-head"><span class="g-kicker">Drag and drop, in preview</span><h2>Try the idea</h2><p>A page is a structure that people can read. The builder and the finished app draw it with the same components.</p></div>
      <gio-builder />
    </div></section>

    <section class="g-section g-soft"><div class="g-container">
      <div class="g-section-head"><span class="g-kicker">In one place</span><h2>From an idea to a running app</h2></div>
      <div class="g-bento">
        @for (one of parts; track one.name) {
          <div class="g-card g-glow g-fly" [class.g-wide]="one.wide"><gio-icon class="g-icon" [name]="one.icon" /><h3>{{ one.name }}</h3><p>{{ one.says }}</p><span class="g-status" [class.g-available]="one.works">{{ one.works ? 'In preview' : 'In development' }}</span></div>
        }
      </div>
    </div></section>

    <section class="g-section" id="context"><div class="g-container">
      <div class="g-section-head"><span class="g-kicker">Context switch, in development</span><h2>The right tools for the task, and no others</h2><p>An ERP has hundreds of actions. Offering all of them makes an assistant slow and unsafe. The context switch connects what belongs to the task and the person.</p></div>
      <gio-contexts />
      <p class="turn"><a routerLink="/blog/context-switching-with-ai">Why an AI needs to switch context</a></p>
    </div></section>

    <section class="g-section g-soft"><div class="g-narrow">
      <h2>Questions</h2>
      <div class="g-accordion">@for (one of questions; track one[0]) { <details><summary>{{ one[0] }}</summary><p>{{ one[1] }}</p></details> }</div>
    </div></section>
    <section class="g-cta-band"><div class="g-container"><h2>Bring one page you wish you had</h2><p class="g-lead">We build a first version of it with you, in the demo.</p><div class="g-btns"><a class="g-btn g-primary" [href]="demo">Ask for a demo</a></div></div></section>
  `,
})
export class Maya {
  protected readonly demo = DEMO;
  protected readonly questions = QUESTIONS;
  protected readonly parts = [
    { name: 'Pages', icon: 'dashboard', says: 'Sections, layouts and elements that you drag into place, for a computer, a tablet and a phone.', works: true, wide: true },
    { name: 'Themes', icon: 'palette', says: 'Colors, corners and typefaces in one place. Every page follows.', works: true },
    { name: 'Conditions', icon: 'condition', says: 'Show a field only when it is needed, without a line of code.', works: true },
    { name: 'Charts and tables', icon: 'column-chart', says: 'Connected to your data.', works: true },
    { name: 'Assistant', icon: 'agent', says: 'Describe a page, and get a first version to change by hand.' },
    { name: 'Stories and plans', icon: 'story', says: 'Why a page exists stands beside the page itself, with its tasks and dates.', wide: true },
    { name: 'Tests', icon: 'flask', says: 'Checks that run before others see a change.' },
    { name: 'DevOps', icon: 'pipeline', says: 'From saved to online, in guided steps.' },
  ] as { name: string; icon: string; says: string; works?: boolean; wide?: boolean }[];

  constructor() {
    about('Maya: drag-and-drop app platform for ERP | GEETH IO', 'Maya builds business apps by drag and drop on the core of your ERP, with projects, DevOps and an AI context switch based on MCP in development.', 'maya/', { crumbs: [['Maya', 'maya/']], questions: QUESTIONS, offers: { name: 'Maya', description: 'A drag-and-drop app platform for business apps, powered by Geeth.AI.' } });
  }
}
