import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { about } from '../about.ts';
import { POSTS } from '../blog/posts.ts';
import { DEMO } from '../company.ts';
import { Builder } from '../parts/builder.ts';
import { Contexts } from '../parts/contexts.ts';
import { Fields } from '../parts/fields.ts';
import { Icon } from '../parts/icon.ts';
import { Themes } from '../parts/themes.ts';

const QUESTIONS: [string, string][] = [
  ['Do I need to write code?', 'Not to lay out pages, forms, lists and dashboards, or for common rules such as showing a field or adding up lines. Some checks and calculations are still written as small scripts, and we are reducing them.'],
  ['What is a theme, and what is a layer?', 'A theme is the whole look: colors, typefaces, corners and shadows. The components of Maya come in three layers, called mini, pro and ultimate. A theme can be given to the whole app or to one layer.'],
  ['What is MCP?', 'The Model Context Protocol is an open standard that connects AI models with tools and data. We build on it, so that each part of the ERP can offer its actions to the assistant.'],
  ['Does the assistant change my data by itself?', 'No. In our design, it can read and suggest. Actions that change something wait until a person has confirmed them.'],
  ['Which AI is behind it?', 'Geeth.AI, our own AI product. It is in development and will have its own website.'],
];

@Component({
  selector: 'gio-maya',
  imports: [Builder, Contexts, Fields, Icon, RouterLink, Themes],
  template: `
    <section class="gt-page-hero"><div class="gt-container">
      <span class="gt-eyebrow">Maya, powered by Geeth.AI</span><h1>Build the page your ERP is missing</h1>
      <p class="gt-lead">Maya is one platform for apps, projects and releases. You put a page together by hand, choose its look, and connect it to data.</p>
      <div class="gt-btns"><a class="gt-btn gt-primary" [href]="demo">Ask for a demo</a><a class="gt-btn gt-ghost" routerLink="/maya" fragment="api">From fields to an API</a><a class="gt-btn gt-ghost" routerLink="/maya" fragment="context">The context switch</a></div>
    </div></section>

    <section class="gt-section"><div class="gt-container">
      <div class="gt-section-head gt-fly"><span class="gt-kicker">Drag and drop, in preview</span><h2>A whole app is one description</h2><p>Menus, pages, forms and the rules between them are written down in one JSON structure. The builder and the finished app draw it with the same components. Try a small model of the idea.</p></div>
      <gio-builder />
    </div></section>

    <section class="gt-section gt-soft leaf"><div class="gt-container">
      <div class="gt-section-head gt-fly"><span class="gt-kicker">Three layers</span><h2>Mini, pro and ultimate</h2><p>Each layer builds on the one below, so a part is made once and used everywhere.</p></div>
      <div class="gt-grid gt-three">@for (one of layers; track one[0]) { <div class="gt-card gt-glow gt-fly"><gio-icon class="gt-icon" [name]="one[1]" /><h3>{{ one[0] }}</h3><p>{{ one[2] }}</p></div> }</div>
    </div></section>

    <section class="gt-section" id="themes"><div class="gt-container">
      <div class="gt-section-head gt-fly"><span class="gt-kicker">Themes, in preview</span><h2>One choice, a new look</h2><p>Give a theme to the whole sample app, or only to its buttons, its chart or its table.</p></div>
      <gio-themes />
    </div></section>

    <section class="gt-section gt-soft leaf" id="api"><div class="gt-container">
      <div class="gt-section-head gt-fly"><span class="gt-kicker">API builder, in development</span><h2>List the fields, get the API</h2><p>You say what a record holds. Maya’s API builder makes an API that creates, searches, changes and deletes such records, checks what is required, takes files, makes PDFs and sends email. Sign-in and roles for these APIs are being built in.</p></div>
      <gio-fields />
    </div></section>

    <section class="gt-section"><div class="gt-container">
      <div class="gt-section-head gt-fly"><span class="gt-kicker">In one place</span><h2>From an idea to a running app</h2></div>
      <div class="gt-bento">
        @for (one of parts; track one.name) {
          <div class="gt-card gt-glow gt-fly" [class.gt-wide]="one.wide"><gio-icon class="gt-icon" [name]="one.icon" /><h3>{{ one.name }}</h3><p>{{ one.says }}</p><span class="gt-status" [class.gt-available]="one.works">{{ one.works ? 'In preview' : 'In development' }}</span></div>
        }
      </div>
    </div></section>

    <section class="gt-section gt-soft leaf" id="context"><div class="gt-container">
      <div class="gt-section-head gt-fly"><span class="gt-kicker">Context switch, in development</span><h2>The right tools for the task, and no others</h2><p>An ERP has hundreds of actions. Offering all of them makes an assistant slow and unsafe. The context switch connects what belongs to the task and the person.</p></div>
      <gio-contexts />
    </div></section>

    <section class="gt-section"><div class="gt-container">
      <h2>Read more</h2>
      <div class="gt-grid gt-three">@for (post of posts; track post.slug) { <a class="gt-card gt-fly" [routerLink]="['/blog', post.slug]"><gio-icon class="gt-icon" [name]="post.icon" /><h3>{{ post.title }}</h3><p>{{ post.description }}</p></a> }</div>
    </div></section>

    <section class="gt-section gt-soft"><div class="gt-narrow">
      <h2>Questions</h2>
      <div class="gt-accordion">@for (one of questions; track one[0]) { <details><summary>{{ one[0] }}</summary><p>{{ one[1] }}</p></details> }</div>
    </div></section>
    <section class="gt-cta-band"><div class="gt-container"><h2>Bring one page you wish you had</h2><p class="gt-lead">We build a first version of it with you, in the demo.</p><div class="gt-btns"><a class="gt-btn gt-primary" [href]="demo">Ask for a demo</a></div></div></section>
  `,
})
export class Maya {
  protected readonly demo = DEMO;
  protected readonly questions = QUESTIONS;
  protected readonly posts = POSTS.filter((post) => post.tags.includes('Maya'));
  protected readonly layers = [
    ['Mini', 'cube', 'The base parts, such as buttons and fields. Size, spacing, border and shadow work the same on each.'],
    ['Pro', 'layers', 'Builds on mini and adds richer parts, such as a text editor, charts and a Gantt chart.'],
    ['Ultimate', 'blocks', 'Parts driven by the app’s description, which put mini and pro together for a whole job.'],
  ] as const;
  protected readonly parts = [
    { name: 'Pages', icon: 'dashboard', says: 'Sections, layouts and elements that you drag into place, with views for a computer, a tablet and a phone.', works: true, wide: true },
    { name: 'Themes', icon: 'palette', says: 'Colors, corners and typefaces in one place. Every page follows.', works: true },
    { name: 'Conditions', icon: 'condition', says: 'When this happens, then do that: show, open, fill in, add up, save.', works: true },
    { name: 'Charts and tables', icon: 'column-chart', says: 'Connected to your data.', works: true },
    { name: 'Assistant', icon: 'agent', says: 'Describe a page, and get a first version to change by hand.' },
    { name: 'Stories and plans', icon: 'story', says: 'Why a page exists stands beside the page itself, with its tasks and dates.', wide: true },
    { name: 'Tests', icon: 'flask', says: 'Checks that run before others see a change.' },
    { name: 'DevOps', icon: 'pipeline', says: 'From saved to online, in guided steps.' },
  ] as { name: string; icon: string; says: string; works?: boolean; wide?: boolean }[];

  constructor() {
    about('Maya: drag-and-drop app platform for ERP | GEETH IO', 'Maya builds business apps by drag and drop: one description per app, themes for every part, an API from a list of fields, and an AI context switch.', 'maya/', { crumbs: [['Maya', 'maya/']], questions: QUESTIONS, offers: { name: 'Maya', description: 'A drag-and-drop app platform for business apps, powered by Geeth.AI.' } });
  }
}
