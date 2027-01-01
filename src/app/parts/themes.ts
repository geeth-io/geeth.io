import { Component, computed, signal } from '@angular/core';

/** Some of the themes of Geeth Theme, by id. A test checks that each of them exists. */
export const LOOKS: [id: string, name: string][] = [
  ['geeth', 'GEETH'], ['calmdraft', 'Calmdraft'], ['blankish', 'Blankish'], ['pebblique', 'Pebblique'], ['frostelle', 'Frostelle'],
  ['loudette', 'Loudette'], ['embernox', 'Embernox'], ['squishberry', 'Squishberry'], ['violumen', 'Violumen'], ['jadeplane', 'Jadeplane'],
];
type Layer = 'mini' | 'pro' | 'ultimate';
const LAYERS: [layer: Layer, name: string, part: string][] = [['mini', 'Mini', 'the buttons and the field'], ['pro', 'Pro', 'the chart'], ['ultimate', 'Ultimate', 'the table']];

/** One choice changes the look of a whole sample app, or of one layer of its parts. */
@Component({
  selector: 'gio-themes',
  template: `
    <form class="gt-form gt-card" (submit)="$event.preventDefault()">
      <div class="gt-fields">
        <label>Theme of the whole app <select (change)="app.set($any($event.target).value)">@for (one of looks; track one[0]) { <option [value]="one[0]" [selected]="one[0] === app()">{{ one[1] }}</option> }</select></label>
        <label>Light or dark <select (change)="mode.set($any($event.target).value)">@for (one of modes; track one) { <option [value]="one" [selected]="one === mode()">{{ one === 'dark' ? 'Dark' : 'Light' }}</option> }</select></label>
        @for (layer of layers; track layer[0]) {
          <label>{{ layer[1] }}: {{ layer[2] }} <select (change)="set(layer[0], $any($event.target).value)"><option value="">Same as the app</option>@for (one of looks; track one[0]) { <option [value]="one[0]">{{ one[1] }}</option> }</select></label>
        }
      </div>
    </form>
    <div class="gt-frame gt-mt-4">
      <div class="gt-frame-bar"><i></i><i></i><i></i><span>A sample app with sample data</span></div>
      <div class="gt-frame-body scope" [attr.data-theme]="app()" [attr.data-mode]="mode()">
        <div class="gt-row gt-between gt-gap-3"><h3 class="gt-mb-0">Invoices</h3><div class="gt-row gt-gap-3 scope bare" [attr.data-theme]="look('mini')" [attr.data-mode]="mode()">
          <label class="gt-only-read" for="find">Search invoices</label><input id="find" placeholder="Search invoices" />
          <button type="button" class="gt-btn gt-small gt-primary">New invoice</button><button type="button" class="gt-btn gt-small gt-outline">Export</button></div></div>
        <div class="gt-grid gt-two gt-mt-4">
          <div class="gt-card scope" [attr.data-theme]="look('pro')" [attr.data-mode]="mode()"><h4>Paid each month</h4>
            <div class="gt-spark tall" role="img" aria-label="Sample chart: payments from January to June, mostly rising"><i style="--gt-part: 38"></i><i style="--gt-part: 52"></i><i style="--gt-part: 47"></i><i style="--gt-part: 66"></i><i style="--gt-part: 74"></i><i style="--gt-part: 92"></i></div></div>
          <div class="gt-card scope" [attr.data-theme]="look('ultimate')" [attr.data-mode]="mode()">
            <div class="gt-table-scroll" tabindex="0" role="region" aria-label="Sample invoices"><table class="gt-table gt-compact">
              <thead><tr><th scope="col">Customer</th><th scope="col">Amount</th><th scope="col">State</th></tr></thead>
              <tbody><tr><td>Lakeview Bakery</td><td>$480</td><td><span class="gt-status gt-available">Paid</span></td></tr><tr><td>Bay View Dental</td><td>$1,250</td><td><span class="gt-status">Unpaid</span></td></tr></tbody>
            </table></div></div>
        </div>
      </div>
    </div>
    <p class="gt-note gt-mt-3">The same choice, as an app’s description would hold it:</p>
    <pre class="gt-code" tabindex="0" aria-label="The look as JSON">{{ json() }}</pre>
  `,
})
export class Themes {
  protected readonly looks = LOOKS;
  protected readonly layers = LAYERS;
  protected readonly modes = ['light', 'dark'];
  protected readonly app = signal('calmdraft');
  protected readonly mode = signal('light');
  private readonly own = signal<Partial<Record<Layer, string>>>({});
  protected readonly look = (layer: Layer) => this.own()[layer] || this.app();
  protected readonly json = computed(() => {
    const layers = Object.fromEntries(Object.entries(this.own()).filter(([, value]) => value));
    return JSON.stringify({ theme: { theme: this.app(), mode: this.mode() }, ...(Object.keys(layers).length && { layers }) });
  });

  protected set(layer: Layer, value: string): void { this.own.update((all) => ({ ...all, [layer]: value })); }
}
