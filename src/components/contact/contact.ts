import { Component} from '@angular/core';
import { GtContainerUltimateComponent, Page, setPage } from '@geeth-io/ultimate';
import { Store } from '@ngrx/store';
import ContactJson from './contact.json';

@Component({
    selector: 'app-contact',
    templateUrl: './contact.html',
    standalone: true,
    imports: [GtContainerUltimateComponent]
})
export class ContactComponent {

    CONTACT_PAGE: Page = ContactJson as any;

    constructor(private store$: Store) {
        this.store$.dispatch(setPage({ page: this.CONTACT_PAGE }));
    }

}