import { Component} from '@angular/core';
import { GtContainerUltimateComponent, Page, setPage } from '@geeth.io/ultimate';
import { Store } from '@ngrx/store';
import ProductsJson from './products.json';

@Component({
    selector: 'app-products',
    templateUrl: './products.html',
    standalone: true,
    imports: [GtContainerUltimateComponent]
})
export class ProductsComponent {

    PRODUCTS_PAGE: Page = ProductsJson as any;

    constructor(private store$: Store) {
        this.store$.dispatch(setPage({ page: this.PRODUCTS_PAGE }));
    }

}