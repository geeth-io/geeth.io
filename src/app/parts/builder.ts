import { Component, computed, signal } from '@angular/core';

import { Icon } from './icon.ts';

type Kind = 'heading' | 'number' | 'chart' | 'table' | 'field' | 'button';
const PARTS: { kind: Kind; name: string; icon: string; data: object }[] = [
  { kind: 'heading', name: 'Heading', icon: 'heading', data: { text: 'Orders today' } },
  { kind: 'number', name: 'Number', icon: 'dollar', data: { label: 'Open orders', from: 'orders.count' } },
  { kind: 'chart', name: 'Chart', icon: 'column-chart', data: { type: 'column', from: 'orders.byDay' } },
  { kind: 'table', name: 'Table', icon: 'grid-table', data: { from: 'orders', columns: ['customer', 'total'] } },
  { kind: 'field', name: 'Field', icon: 'text-tool', data: { label: 'Customer', required: true } },
  { kind: 'button', name: 'Button', icon: 'cursor', data: { text: 'New order', does: 'orders.create' } },
];

/** A small working model of the page builder: drag a part to the page, or press it, and see the structure behind it. */
@Component({
  selector: 'gio-builder',
  imports: [Icon],
  template: `
    <div class="gt-frame">
      <div class="gt-frame-bar"><i></i><i></i><i></i><span>Maya, a small model of it</span></div>
      <div class="gt-frame-body builder">
        <div class="palette" role="group" aria-label="Parts">
          @for (part of parts; track part.kind) {
            <button type="button" draggable="true" (dragstart)="drag($event, part.kind)" (dragend)="over.set(false)" (click)="add(part.kind)" [attr.aria-label]="'Add ' + part.name">
              <gio-icon [name]="part.icon" />{{ part.name }}
            </button>
          }
        </div>
        <div class="page" [class.over]="over()" (dragover)="$event.preventDefault(); over.set(true)" (dragleave)="over.set(false)" (drop)="drop($event)">
          @for (one of page(); track one.id; let i = $index, last = $last) {
            <div class="placed">
              @switch (one.kind) {
                @case ('heading') { <strong class="big">Orders today</strong> }
                @case ('number') { <div class="gt-stat"><b>24</b><span>Open orders</span></div> }
                @case ('chart') { <div class="gt-spark" role="img" aria-label="Orders by day, rising"><i style="--gt-part: 35"></i><i style="--gt-part: 50"></i><i style="--gt-part: 42"></i><i style="--gt-part: 68"></i><i style="--gt-part: 80"></i><i style="--gt-part: 95"></i></div> }
                @case ('table') { <table class="gt-table"><tbody><tr><td>Lakeview Bakery</td><td>$480</td></tr><tr><td>Third Ward Cycles</td><td>$1,250</td></tr></tbody></table> }
                @case ('field') { <span class="as-field">Customer *</span> }
                @case ('button') { <span class="gt-btn gt-small gt-primary">New order</span> }
              }
              <span class="tools">
                <button type="button" (click)="move(i, -1)" [disabled]="i === 0" [attr.aria-label]="'Move ' + one.kind + ' up'"><gio-icon name="up" /></button>
                <button type="button" (click)="move(i, 1)" [disabled]="last" [attr.aria-label]="'Move ' + one.kind + ' down'"><gio-icon name="down" /></button>
                <button type="button" (click)="remove(i)" [attr.aria-label]="'Remove ' + one.kind"><gio-icon name="close" /></button>
              </span>
            </div>
          } @empty { <p class="gt-note">The page is empty. Drag a part here, or press one.</p> }
        </div>
        <pre class="gt-code" tabindex="0" aria-label="The page as JSON">{{ json() }}</pre>
      </div>
    </div>
    <p class="gt-note gt-mt-3" role="status">{{ said() }}</p>
  `,
})
export class Builder {
  protected readonly parts = PARTS;
  protected readonly over = signal(false);
  protected readonly said = signal('Drag a part to the page, or press it. This model saves nothing.');
  protected readonly page = signal<{ id: number; kind: Kind }[]>([{ id: 1, kind: 'heading' }, { id: 2, kind: 'number' }, { id: 3, kind: 'table' }]);
  protected readonly json = computed(() => JSON.stringify({ page: 'orders', parts: this.page().map(({ kind }) => ({ part: kind, ...this.about(kind).data })) }, null, 2));
  private next = 4;

  private about(kind: Kind) { return PARTS.find((part) => part.kind === kind)!; }

  protected add(kind: Kind): void {
    if (this.page().length >= 7) { this.said.set('This small page is full. Remove a part first.'); return; }
    this.page.update((all) => [...all, { id: this.next++, kind }]);
    this.said.set(`${this.about(kind).name} added. The structure on the right has it too.`);
  }

  protected drag(event: DragEvent, kind: Kind): void {
    event.dataTransfer?.setData('text/plain', kind);
  }

  protected drop(event: DragEvent): void {
    event.preventDefault();
    this.over.set(false);
    const kind = event.dataTransfer?.getData('text/plain');
    if (PARTS.some((part) => part.kind === kind)) this.add(kind as Kind);
  }

  protected move(from: number, by: number): void {
    this.page.update((all) => { const next = [...all]; next.splice(from + by, 0, ...next.splice(from, 1)); return next; });
  }

  protected remove(at: number): void {
    this.page.update((all) => all.filter((_, i) => i !== at));
    this.said.set('Removed.');
  }
}
