import { Component, computed, signal } from '@angular/core';

import { Icon } from './icon.ts';

const CONTEXTS = [
  {
    id: 'close', name: 'Month end', icon: 'ledger', sees: ['Invoices', 'Bank statements', 'Categories'], may: ['Compare totals', 'List open items'], asks: ['Post an entry'], away: ['Salaries', 'Customer notes'],
    question: 'Why is May not balanced?', answer: 'One bank payment of $312.40 has no receipt. It came from Badger Office Supply on May 28. Shall I ask Ben for the receipt?',
  },
  {
    id: 'stock', name: 'Goods receiving', icon: 'pallet', sees: ['Purchase orders', 'Stock', 'Suppliers'], may: ['Compare a delivery', 'Find an order'], asks: ['Correct the stock'], away: ['Bank accounts', 'Payslips'],
    question: 'Forty boxes arrived. Is that right?', answer: 'Order 1187 has 48 boxes, so 8 are missing. The supplier announced a second delivery for Thursday. I can record 40 and leave the rest open.',
  },
  {
    id: 'team', name: 'Team planning', icon: 'timesheet', sees: ['Calendar', 'Teams', 'Leave'], may: ['Find free days', 'Compare plans'], asks: ['Approve leave'], away: ['Pay', 'Invoices'],
    question: 'Can Asha take the first week of June off?', answer: 'Yes. Chen covers the same work and is here all week. The workshop on June 4 needs a new host. Do you want to approve the leave?',
  },
  {
    id: 'call', name: 'Customer call', icon: 'headphones', sees: ['Customer', 'Orders', 'Open requests'], may: ['Sum up the history', 'Draft a reply'], asks: ['Send a message'], away: ['Other customers', 'Costs'],
    question: 'Third Ward Cycles is calling. What should I know?', answer: 'They ordered last week and the delivery is one day late. One request about a wrong invoice is still open since Monday. Start with that.',
  },
];

/** What a context switch does, with sample data: the task decides what the assistant can see and do. */
@Component({
  selector: 'gio-contexts',
  imports: [Icon],
  template: `
    <div class="gt-segments" role="radiogroup" aria-label="Context">
      @for (one of all; track one.id) {
        <label><input type="radio" name="context" [value]="one.id" [checked]="one.id === now().id" (change)="chosen.set(one.id)" />{{ one.name }}</label>
      }
    </div>
    <div class="gt-grid gt-two contexts">
      <div class="gt-card">
        <h3><gio-icon [name]="now().icon" /> {{ now().name }}</h3>
        <dl>
          <dt>It sees</dt><dd><ul class="gt-chips">@for (one of now().sees; track one) { <li>{{ one }}</li> }</ul></dd>
          <dt>It may do</dt><dd><ul class="gt-chips">@for (one of now().may; track one) { <li>{{ one }}</li> }</ul></dd>
          <dt>It asks first</dt><dd><ul class="gt-chips">@for (one of now().asks; track one) { <li><gio-icon name="approval" />{{ one }}</li> }</ul></dd>
          <dt>Out of reach</dt><dd><ul class="gt-chips away">@for (one of now().away; track one) { <li><gio-icon name="lock" />{{ one }}</li> }</ul></dd>
        </dl>
      </div>
      <div class="gt-card talk" aria-live="polite">
        <p class="me"><span class="gt-only-read">Question: </span>{{ now().question }}</p>
        <p class="ai"><span class="gt-only-read">Answer: </span>{{ now().answer }}</p>
        <p class="gt-note">Sample data and prepared answers. The context switch is in development.</p>
      </div>
    </div>
  `,
})
export class Contexts {
  protected readonly all = CONTEXTS;
  protected readonly chosen = signal('close');
  protected readonly now = computed(() => CONTEXTS.find((one) => one.id === this.chosen())!);
}
