import { Component, computed, signal } from '@angular/core';

import { Icon } from './icon.ts';
import { cents, money, RECEIPT, receiptTotal } from './model.ts';

const STEPS = ['Photo', 'Read', 'Check', 'Match', 'Saved'];
const BANK: [id: string, date: string, words: string, amount: number][] = [['print', 'May 14', 'Third Ward Print', 24000], ['fuel', 'May 13', 'Lakeshore Fuel', receiptTotal()], ['fuel2', 'May 6', 'Lakeshore Fuel', 5320]];

/** A receipt from the photo to the matched payment, with sample data. Nothing is uploaded or saved. */
@Component({
  selector: 'gio-receipt',
  imports: [Icon],
  template: `
    <ol class="gt-pipe" aria-label="Steps">@for (name of steps; track name; let i = $index) { <li [class.gt-good]="i < step()" [attr.aria-current]="i === step() ? 'step' : null">{{ name }}</li> }</ol>
    <div class="gt-grid gt-two">
      <div class="paper" [class.scanning]="step() === 1" role="img" [attr.aria-label]="'A sample receipt of ' + receipt.shop">
        <b>{{ receipt.shop }}</b><span>{{ receipt.date }}</span>
        @for (line of receipt.lines; track line[0]) { <p><span>{{ line[0] }}</span><span>{{ money(line[1]) }}</span></p> }
        <p><span>Tax</span><span>{{ money(receipt.tax) }}</span></p>
        <p class="sum"><span>Total</span><span class="fold">{{ money(total) }}</span></p>
      </div>
      <div class="gt-card gt-stack gt-gap-3">
        @switch (step()) {
          @case (0) {
            <h3>Take a photo</h3><p>In this sample the photo is already there. A fold runs across the total.</p>
            <button type="button" class="gt-btn gt-primary" (click)="go(1)"><gio-icon name="smart-scan" /> Read the receipt</button>
          }
          @case (1) {
            <h3>What was read</h3>
            <dl class="read"><dt>Shop</dt><dd>{{ receipt.shop }}</dd><dt>Date</dt><dd>{{ receipt.date }}</dd><dt>Tax</dt><dd>{{ money(receipt.tax) }}</dd><dt>Total</dt><dd>{{ money(receipt.read) }}</dd></dl>
            <button type="button" class="gt-btn gt-primary" (click)="go(2)">Check it</button>
          }
          @case (2) {
            <h3>Check what was read</h3>
            <form class="gt-form" (submit)="$event.preventDefault()"><label>Total <input inputmode="decimal" [value]="typed()" (input)="typed.set($any($event.target).value)" /></label></form>
            @if (adds()) { <p class="gt-alert gt-good">The lines and the tax add up to the total.</p> }
            @else { <p class="gt-alert gt-warn">The lines and the tax make {{ money(total) }}, not {{ typed() || 'nothing' }}. Compare with the photo.</p> }
            <button type="button" class="gt-btn gt-primary" [disabled]="!adds()" (click)="go(3)">Confirm</button>
          }
          @case (3) {
            <h3>Find the payment</h3>
            <fieldset class="gt-stack"><legend>Lines of the bank statement</legend>
              @for (line of bank; track line[0]) { <label class="gt-choice"><input type="radio" name="bank" [checked]="picked() === line[0]" (change)="picked.set(line[0])" /> {{ line[1] }} · {{ line[2] }} · {{ money(line[3]) }}</label> }
            </fieldset>
            @if (picked() && !matches()) { <p class="gt-alert gt-warn">The amounts differ. Look for another line.</p> }
            <button type="button" class="gt-btn gt-primary" [disabled]="!matches()" (click)="go(4)">Match and save</button>
          }
          @case (4) {
            <h3>Matched</h3><p>The transaction of {{ money(total) }} keeps its photo, and the bank line is settled.</p>
            <span class="gt-status gt-available">Matched</span>
            <button type="button" class="gt-btn gt-outline" (click)="again()">Start again</button>
          }
        }
      </div>
    </div>
    <p class="gt-note gt-mt-3" role="status">Step {{ step() + 1 }} of 5: {{ steps[step()] }}. Sample data. Nothing is uploaded or saved.</p>
  `,
})
export class Receipt {
  protected readonly steps = STEPS;
  protected readonly bank = BANK;
  protected readonly receipt = RECEIPT;
  protected readonly total = receiptTotal();
  protected readonly money = money;
  protected readonly step = signal(0);
  protected readonly typed = signal(money(RECEIPT.read));
  protected readonly picked = signal('');
  protected readonly adds = computed(() => cents(this.typed()) === this.total);
  protected readonly matches = computed(() => BANK.find((line) => line[0] === this.picked())?.[3] === this.total);

  protected go(step: number): void { this.step.set(step); }
  protected again(): void { this.step.set(0); this.typed.set(money(RECEIPT.read)); this.picked.set(''); }
}
