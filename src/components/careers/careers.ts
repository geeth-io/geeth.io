import { Component} from '@angular/core';
import { GtContainerUltimateComponent, Page, setPage } from '@geeth-io/ultimate';
import { Store } from '@ngrx/store';
import CareersJson from './careers.json';

@Component({
    selector: 'app-careers',
    templateUrl: './careers.html',
    standalone: true,
    imports: [GtContainerUltimateComponent]
})
export class CareersComponent {

    CAREERS_PAGE: Page = CareersJson as any;

    constructor(private store$: Store) {
        this.store$.dispatch(setPage({ page: this.CAREERS_PAGE }));
    }

}