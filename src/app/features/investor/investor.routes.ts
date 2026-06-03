import { Routes } from '@angular/router';
import { InvestorLayoutComponent } from './investor-layout/investor-layout.component';

export const INVESTOR_ROUTES: Routes = [
  {
    path: '',
    component: InvestorLayoutComponent,
    children: [
      { path: '', redirectTo: 'plans', pathMatch: 'full' },
      {
        path: 'plans',
        loadComponent: () => import('./plans/plan-list/plan-list.component').then(m => m.PlanListComponent),
      },
      {
        path: 'plans/new',
        loadComponent: () => import('./plans/plan-form/plan-form.component').then(m => m.PlanFormComponent),
      },
      {
        path: 'plans/:id/edit',
        loadComponent: () => import('./plans/plan-form/plan-form.component').then(m => m.PlanFormComponent),
      },
      {
        path: 'plans/:planId/tenders',
        loadComponent: () => import('./tenders/tender-list/tender-list.component').then(m => m.TenderListComponent),
      },
      {
        path: 'plans/:planId/tenders/new',
        loadComponent: () => import('./tenders/tender-form/tender-form.component').then(m => m.TenderFormComponent),
      },
      {
        path: 'tenders/:id/edit',
        loadComponent: () => import('./tenders/tender-form/tender-form.component').then(m => m.TenderFormComponent),
      },
      {
        path: 'bidding-docs',
        loadComponent: () => import('./bidding-docs/bidding-doc-list/bidding-doc-list.component').then(m => m.BiddingDocListComponent),
      },
      {
        path: 'bidding-docs/:tenderId',
        loadComponent: () => import('./bidding-docs/bidding-doc-detail/bidding-doc-detail.component').then(m => m.BiddingDocDetailComponent),
      },
    ],
  },
];
