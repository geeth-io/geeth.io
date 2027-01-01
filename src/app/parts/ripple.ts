import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { area, STATES } from '../erp.ts';
import { Icon } from './icon.ts';

type Step = [slug: string, what: string];
const EVENTS: { id: string; name: string; happens: string; icon: string; steps: Step[] }[] = [
  { id: 'sale', name: 'A sale', happens: 'Ten chairs are sold', icon: 'handshake', steps: [['crm', 'The customer’s page shows the order'], ['supply-chain', 'Ten chairs leave the stock'], ['finance', 'An invoice can go out'], ['accounting', 'Income and what is owed follow']] },
  { id: 'hire', name: 'A new colleague', happens: 'Asha joins on Monday', icon: 'people', steps: [['hrms', 'One record: team, manager, start date'], ['payroll', 'The first payslip has what it needs'], ['devops', 'Access starts with the job'], ['projects', 'Her team can plan with her']] },
  { id: 'receipt', name: 'A receipt', happens: 'A driver buys fuel', icon: 'receipt', steps: [['finance', 'A photo becomes a transaction'], ['finance', 'The bank line finds its receipt'], ['projects', 'The cost belongs to a project'], ['accounting', 'The books have their entry']] },
];

/** One thing happens, and reaches every part that needs it. Each card says how far that part is. */
@Component({
  selector: 'gio-ripple',
  imports: [Icon, RouterLink],
  template: `
    <div class="gt-segments" role="radiogroup" aria-label="What happens">
      @for (one of events; track one.id) { <label><input type="radio" name="event" [checked]="one.id === now().id" (change)="chosen.set(one.id)" />{{ one.name }}</label> }
    </div>
    <div class="ripple">
      <p class="start gt-card"><gio-icon class="gt-icon" [name]="now().icon" /><strong>{{ now().happens }}</strong><span class="gt-note">Written once</span></p>
      <ol aria-live="polite">
        @for (step of steps(); track now().id + step.what; let i = $index) {
          <li [style.--i]="i"><a class="gt-card" [routerLink]="['/erp', step.slug]"><gio-icon [name]="step.icon" /><span><strong>{{ step.name }}</strong><br />{{ step.what }}</span><span class="gt-status" [class.gt-available]="step.preview">{{ step.state }}</span></a></li>
        }
      </ol>
    </div>
  `,
})
export class Ripple {
  protected readonly events = EVENTS;
  protected readonly chosen = signal('sale');
  protected readonly now = computed(() => EVENTS.find((one) => one.id === this.chosen())!);
  protected readonly steps = computed(() => this.now().steps.map(([slug, what]) => {
    const one = area(slug);
    return { slug, what, name: one.name, icon: one.icon, state: STATES[one.state].label, preview: one.state === 'preview' };
  }));
}
