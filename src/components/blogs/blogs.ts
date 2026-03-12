import { Component} from '@angular/core';
import { GtContainerUltimateComponent, Page, setPage } from '@geeth.io/ultimate';
import { Store } from '@ngrx/store';
import BlogsJson from './blogs.json';

@Component({
    selector: 'app-careers',
    templateUrl: './blogs.html',
    standalone: true,
    imports: [GtContainerUltimateComponent]
})
export class BlogsComponent {

    BLOGS_PAGE: Page = BlogsJson as any;

    constructor(private store$: Store) {
        this.store$.dispatch(setPage({ page: this.BLOGS_PAGE }));
    }

}