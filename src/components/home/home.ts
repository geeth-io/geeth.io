import { Component} from '@angular/core';
import { GtContainerUltimateComponent, Page, setPage } from '@geeth.io/ultimate';
import { Store } from '@ngrx/store';
import HomeJson from './home.json';

@Component({
    selector: 'app-home',
    templateUrl: './home.html',
    standalone: true,
    imports: [GtContainerUltimateComponent]
})
export class HomeComponent {

    HERO_PAGE: Page = HomeJson as any;

    constructor(private store$: Store) {
        this.store$.dispatch(setPage({ page: this.HERO_PAGE }));
    }

}