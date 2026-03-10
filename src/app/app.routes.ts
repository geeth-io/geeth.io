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
    }
];
