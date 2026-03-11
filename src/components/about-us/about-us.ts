import { Component} from '@angular/core';
import { GtContainerUltimateComponent, Page, setPage } from '@geeth.io/ultimate';
import { Store } from '@ngrx/store';
import AboutUsJson from './about-us.json';

@Component({
    selector: 'app-about-us',
    templateUrl: './about-us.html',
    standalone: true,
    imports: [GtContainerUltimateComponent]
})
export class AboutUsComponent {

    ABOUT_US_PAGE: Page = AboutUsJson as any;

    constructor(private store$: Store) {
        this.store$.dispatch(setPage({ page: this.ABOUT_US_PAGE }));
    }

}