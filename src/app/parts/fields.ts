import { Component, computed, signal } from '@angular/core';

import { Icon } from './icon.ts';
import { KINDS, offers, problems, serial } from './model.ts';
import type { Field, Kind, Row } from './model.ts';

/** List some fields, and see the form, the table and the API that would come of them. All of it stays in the browser. */
@Component({
  selector: 'gio-fields',
  imports: [Icon],
  template: `
    <div class="g-grid g-two">
      <div class="g-card g-stack g-gap-3">
        <h3>Your fields</h3>
        <ul class="fields">
          @for (field of fields(); track field.id) {
            <li><span><strong>{{ field.name }}</strong> <span class="g-note">{{ kind(field.kind) }}{{ field.required ? ', required' : '' }}{{ field.unique ? ', no doubles' : '' }}</span></span>
              <button type="button" class="g-btn g-small g-outline" (click)="remove(field.id)" [disabled]="fields().length === 1" [attr.aria-label]="'Remove the field ' + field.name"><gio-icon name="close" /></button></li>
          }
        </ul>
        <form class="g-form" (submit)="add($event, name, type, required, unique)">
          <div class="g-fields">
            <label>Name of a new field <input #name maxlength="24" autocomplete="off" /></label>
            <label>Kind <select #type>@for (one of kinds; track one[0]) { <option [value]="one[0]">{{ one[1] }}</option> }</select></label>
          </div>
          <div class="g-row g-gap-3">
            <label class="g-choice"><input type="checkbox" #required /> Required</label>
            <label class="g-choice"><input type="checkbox" #unique /> No doubles</label>
            <button class="g-btn g-small g-secondary">Add field</button>
          </div>
        </form>
      </div>
      <div class="g-card g-stack g-gap-3">
        <h3>The form</h3>
        <form class="g-form g-flow" (submit)="save($event)" novalidate>
          @for (field of fields(); track field.id) {
            @switch (field.kind) {
              @case ('yesno') { <label class="g-choice"><input type="checkbox" [name]="'f' + field.id" /> {{ field.name }}</label> }
              @case ('serial') { <p class="g-note">{{ field.name }} is numbered when the record is saved.</p> }
              @case ('file') { <label>{{ field.name }} <input type="file" [name]="'f' + field.id" [required]="field.required" /></label> }
              @default { <label>{{ field.name }}{{ field.required ? ' *' : '' }} <input [type]="field.kind === 'text' ? 'text' : field.kind" [name]="'f' + field.id" /></label> }
            }
          }
          <button class="g-btn g-primary">Save a record</button>
        </form>
        @if (wrong().length) { <ul class="g-alert g-bad" role="alert">@for (line of wrong(); track line) { <li>{{ line }}</li> }</ul> }
      </div>
    </div>
    <div class="g-grid g-two g-mt-4">
      <div class="g-card">
        <h3>The table</h3>
        <div class="g-table-scroll" tabindex="0" role="region" aria-label="Saved records">
          <table class="g-table g-compact">
            <thead><tr>@for (field of fields(); track field.id) { <th scope="col">{{ field.name }}</th> }</tr></thead>
            <tbody>@for (row of rows(); track $index) { <tr>@for (field of fields(); track field.id) { <td>{{ row[field.id] || '–' }}</td> }</tr> }</tbody>
          </table>
        </div>
        @if (!rows().length) { <p class="g-note g-mt-3">No records yet. Save one with the form.</p> }
      </div>
      <div class="g-card">
        <h3>What the API would do</h3>
        <ul class="g-checks">@for (line of api(); track line) { <li>{{ line }}</li> }</ul>
      </div>
    </div>
    <p class="g-note g-mt-3" role="status">{{ said() }}</p>
  `,
})
export class Fields {
  protected readonly kinds = KINDS;
  protected readonly fields = signal<Field[]>([
    { id: 1, name: 'Number', kind: 'serial', required: false, unique: false },
    { id: 2, name: 'Supplier', kind: 'text', required: true, unique: false },
    { id: 3, name: 'Email', kind: 'email', required: false, unique: true },
    { id: 4, name: 'Amount', kind: 'number', required: true, unique: false },
    { id: 5, name: 'Due', kind: 'date', required: false, unique: false },
  ]);
  protected readonly rows = signal<Row[]>([]);
  protected readonly wrong = signal<string[]>([]);
  protected readonly said = signal('Everything here stays in your browser. Nothing is sent or saved.');
  protected readonly api = computed(() => offers(this.fields()));
  protected readonly kind = (kind: Kind) => KINDS.find((one) => one[0] === kind)![1].toLowerCase();
  private next = 6;

  protected add(event: Event, name: HTMLInputElement, type: HTMLSelectElement, required: HTMLInputElement, unique: HTMLInputElement): void {
    event.preventDefault();
    const words = name.value.trim(), kind = type.value as Kind;
    if (!words) { this.said.set('Give the field a name first.'); name.focus(); return; }
    if (this.fields().length >= 8) { this.said.set('This small sample holds eight fields. Remove one first.'); return; }
    if (this.fields().some((one) => one.name.toLowerCase() === words.toLowerCase())) { this.said.set(`There is a field called ${words} already.`); return; }
    const auto = kind === 'serial' || kind === 'yesno' || kind === 'file';
    this.fields.update((all) => [...all, { id: this.next++, name: words, kind, required: !auto && required.checked, unique: !auto && unique.checked }]);
    this.said.set(`${words} added to the form, the table and the API.`);
    name.value = '';
    required.checked = unique.checked = false;
  }

  protected remove(id: number): void {
    this.fields.update((all) => all.filter((one) => one.id !== id));
    this.said.set('Removed.');
  }

  protected save(event: Event): void {
    event.preventDefault();
    const form = event.target as HTMLFormElement, data = new FormData(form), row: Row = {};
    for (const field of this.fields()) {
      const value = data.get(`f${field.id}`);
      row[field.id] = field.kind === 'serial' ? serial(this.rows().length) : field.kind === 'yesno' ? (value ? 'Yes' : 'No') : typeof value === 'string' ? value.trim() : value?.name ?? '';
    }
    const wrong = problems(this.fields(), row, this.rows());
    this.wrong.set(wrong);
    if (wrong.length) return;
    this.rows.update((all) => [...all, row].slice(-5));
    this.said.set('Saved to the table below.');
    form.reset();
  }
}
