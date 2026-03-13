import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path:'',
        loadComponent: () => import('../components/home/home').then(m => m.HomeComponent)
    },
    {
        path:'careers',
        loadComponent: () => import('../components/careers/careers').then(m => m.CareersComponent)
    },
    {
        path:'contact',
        loadComponent: () => import('../components/contact/contact').then(m => m.ContactComponent)
    },
    {
        path:'about-us',
        loadComponent: () => import('../components/about-us/about-us').then(m => m.AboutUsComponent)
    },
    {
        path: 'blogs',
        loadComponent: () => import('../components/blogs/blogs').then(m => m.BlogsComponent)
    },
    {
        path: 'products',
        loadComponent: () => import('../components/products/products').then(m => m.ProductsComponent)
    }
];
