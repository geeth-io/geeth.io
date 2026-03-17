import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import LayoutJson from '../shared/layout.json'
import { Store } from '@ngrx/store';
import { Page, setConfigPage, GtContainerUltimateComponent } from '@geeth-io/ultimate';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, GtContainerUltimateComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly title = signal('geeth.io');
   LAYOUT_PAGE: Page = LayoutJson as any;

    constructor(private store$: Store) {
        this.store$.dispatch(setConfigPage({
      layout: this. LAYOUT_PAGE.layout,
      conditions: this. LAYOUT_PAGE.conditions
    }));
    }
}
