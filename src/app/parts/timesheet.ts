import { Component, computed, signal } from '@angular/core';

import { STATUSES, totals, works } from './model.ts';
import type { Day, Status } from './model.ts';

const week = (): Day[] => [['Monday', 'present', 8], ['Tuesday', 'home', 8], ['Wednesday', 'present', 9], ['Thursday', 'sick', 0], ['Friday', 'present', 8], ['Saturday', 'weekend', 0], ['Sunday', 'weekend', 0]]
  .map(([name, status, hours]) => ({ name, status, hours }) as Day);
type State = 'open' | 'sent' | 'approved';

/** A week of a sample timesheet: mark the days, see the totals, send it for approval. */
@Component({
  selector: 'gio-timesheet',
  template: `
    <div class="gt-card">
      <div class="gt-row gt-between gt-middle gt-gap-3"><h3>Chen’s week, a sample</h3><span class="gt-status" [class.gt-available]="state() === 'approved'" role="status">{{ words[state()] }}</span></div>
      <div class="gt-form week">
        @for (day of days(); track day.name; let i = $index) {
          <fieldset class="gt-stack"><legend>{{ day.name }}</legend>
            <select [disabled]="state() !== 'open'" (change)="status(i, $any($event.target).value)" [attr.aria-label]="day.name + ', kind of day'">@for (one of statuses; track one[0]) { <option [value]="one[0]" [selected]="one[0] === day.status">{{ one[1] }}</option> }</select>
            <input type="number" min="0" max="16" [value]="day.hours" [disabled]="state() !== 'open' || !works(day.status)" (input)="hours(i, $any($event.target).value)" [attr.aria-label]="day.name + ', hours'" />
          </fieldset>
        }
      </div>
      <div class="gt-stats" aria-live="polite">
        <div class="gt-stat"><b>{{ sum().hours }}</b><span>hours</span></div><div class="gt-stat"><b>{{ sum().working }}</b><span>working days</span></div>
        <div class="gt-stat"><b>{{ sum().leave }}</b><span>leave days</span></div><div class="gt-stat"><b>{{ sum().overtime }}</b><span>hours over eight a day</span></div>
      </div>
      <div class="gt-btns">
        @switch (state()) {
          @case ('open') { <button type="button" class="gt-btn gt-primary" (click)="state.set('sent')">Send to the approver</button> }
          @case ('sent') { <button type="button" class="gt-btn gt-primary" (click)="state.set('approved')">Approve as Asha</button><button type="button" class="gt-btn gt-outline" (click)="state.set('open')">Send back</button> }
          @case ('approved') { <button type="button" class="gt-btn gt-outline" (click)="again()">Start again</button> }
        }
      </div>
    </div>
    <p class="gt-note gt-mt-3">Sample people and hours. Nothing is saved.</p>
  `,
})
export class Timesheet {
  protected readonly statuses = STATUSES;
  protected readonly works = works;
  protected readonly words: Record<State, string> = { open: 'Draft', sent: 'Waiting for approval', approved: 'Approved' };
  protected readonly days = signal(week());
  protected readonly state = signal<State>('open');
  protected readonly sum = computed(() => totals(this.days()));

  private set(at: number, change: (day: Day) => Partial<Day>): void { this.days.update((all) => all.map((day, i) => (i === at ? { ...day, ...change(day) } : day))); }
  protected status(at: number, status: Status): void { this.set(at, (day) => ({ status, hours: works(status) ? day.hours || 8 : 0 })); }
  protected hours(at: number, value: string): void { this.set(at, () => ({ hours: Math.min(16, Math.max(0, Number(value) || 0)) })); }
  protected again(): void { this.days.set(week()); this.state.set('open'); }
}
