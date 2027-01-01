import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Builder } from './builder.ts';
import { Contexts } from './contexts.ts';
import { Fields } from './fields.ts';
import { Receipt } from './receipt.ts';
import { Themes } from './themes.ts';
import { Timesheet } from './timesheet.ts';

const DEMOS = [
  { id: 'receipt', name: 'Receipt', title: 'From a photo to a matched payment', says: 'Read a sample receipt, catch the mistake, and match it with the bank.', see: ['Finance in GEETH IO', '/erp/finance'] },
  { id: 'themes', name: 'Themes', title: 'Change the look of an app', says: 'Real themes of Geeth Theme on a sample app, for all of it or one layer.', see: ['How Maya works', '/maya'] },
  { id: 'fields', name: 'Fields to app', title: 'From a list of fields to a form, a table and an API', says: 'Name the fields, save records, and read what the API would do with them.', see: ['How Maya works', '/maya'] },
  { id: 'timesheet', name: 'Timesheet', title: 'A week on a timesheet', says: 'Mark days, watch the totals, and send it for approval.', see: ['HRMS in GEETH IO', '/erp/hrms'] },
  { id: 'builder', name: 'Page builder', title: 'Move the parts of a page', says: 'A small model of the Maya builder, with the page’s description beside it.', see: ['How Maya works', '/maya'] },
  { id: 'context', name: 'Context switch', title: 'An assistant that knows its place', says: 'Choose a task and see what an assistant could reach. In development.', see: ['Why an AI needs to switch context', '/blog/context-switching-with-ai'] },
] as const;

/** One thing to try at a time, chosen from a row of names. */
@Component({
  selector: 'gio-playground',
  imports: [Builder, Contexts, Fields, Receipt, RouterLink, Themes, Timesheet],
  template: `
    <div class="gt-segments" role="radiogroup" aria-label="What to try">
      @for (one of demos; track one.id) { <label><input type="radio" name="demo" [checked]="one.id === chosen()" (change)="chosen.set(one.id)" />{{ one.name }}</label> }
    </div>
    <div class="gt-mt-4">
      <h3>{{ now().title }}</h3><p>{{ now().says }}</p>
      @switch (chosen()) {
        @case ('receipt') { <gio-receipt /> }
        @case ('themes') { <gio-themes /> }
        @case ('fields') { <gio-fields /> }
        @case ('timesheet') { <gio-timesheet /> }
        @case ('builder') { <gio-builder /> }
        @case ('context') { <gio-contexts /> }
      }
      <p class="turn"><a [routerLink]="now().see[1]">{{ now().see[0] }}</a></p>
    </div>
  `,
})
export class Playground {
  protected readonly demos = DEMOS;
  protected readonly chosen = signal<string>('receipt');
  protected readonly now = computed(() => DEMOS.find((one) => one.id === this.chosen())!);
}
