import { Component, computed, input } from '@angular/core';
import { iconParts } from '@geeth.io/icons';

/** An icon of Geeth Icons. Geeth Theme gives it its size, its color and the style that a visitor chose. */
@Component({
  selector: 'gio-icon',
  host: { 'aria-hidden': 'true' },
  template: `
    <svg class="gt-glyph" viewBox="0 0 24 24">
      @for (part of parts(); track $index) { <path [attr.data-part]="part[0]" [attr.d]="part[1]" /> }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<string>();
  protected readonly parts = computed(() => iconParts(this.name()));
}
