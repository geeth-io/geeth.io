import { Component, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { GtContainerUltimateComponent, Layout, Page, selectLayout, setPage } from '@geeth-io/ultimate';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import CareersJson from './careers.json';

@Component({
    selector: 'app-careers',
    templateUrl: './careers.html',
    standalone: true,
    imports: [GtContainerUltimateComponent, AsyncPipe]
})
export class CareersComponent implements OnInit {

    CAREERS_PAGE: Page = CareersJson as any;
    layout$!: Observable<Layout>;

    constructor(private store$: Store) {
        this.store$.dispatch(setPage({ page: this.CAREERS_PAGE }));
    }

    ngOnInit(): void {
        this.layout$ = this.store$.select(selectLayout);
    }

}