import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { TenderService } from '../../tenders/tender.service';
import { PlanService } from '../../plans/plan.service';
import { Tender } from '../../../../core/models/tender.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';


@Component({
  selector: 'app-bidding-doc-list',
  standalone: true,
  imports: [StatusBadgeComponent],
  template: `
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-xl font-semibold text-gray-900">Hồ sơ mời thầu (HSMT)</h1>
    </div>

    <p class="text-sm text-gray-500 mb-4">Chọn gói thầu để quản lý HSMT:</p>

    @if (loading()) {
      <p class="text-gray-500 text-sm">Đang tải...</p>
    } @else if (allTenders().length === 0) {
      <p class="text-gray-500 text-sm">Chưa có gói thầu nào.</p>
    } @else {
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 divide-y divide-gray-200">
        @for (tender of allTenders(); track tender.id) {
          <div class="flex items-center justify-between px-5 py-4 hover:bg-gray-50">
            <div>
              <div class="flex items-center gap-3">
                <span class="font-mono text-xs text-gray-500">{{ tender.code }}</span>
                <span class="font-medium text-gray-900 text-sm">{{ tender.name }}</span>
                <app-status-badge [status]="tender.status" />
              </div>
              <p class="text-xs text-gray-400 mt-1">{{ typeLabel(tender.type) }}</p>
            </div>
            <button
              (click)="navigate(tender.id)"
              class="px-4 py-2 text-sm text-blue-600 border border-blue-300 rounded-md hover:bg-blue-50">
              Quản lý HSMT →
            </button>
          </div>
        }
      </div>
    }
  `,
})
export class BiddingDocListComponent implements OnInit {
  private router = inject(Router);
  private tenderService = inject(TenderService);
  private planService = inject(PlanService);

  loading = signal(true);
  allTenders = signal<Tender[]>([]);

  ngOnInit(): void {
    this.planService.loadMyPlans().pipe(
      switchMap(plans => {
        if (plans.length === 0) return of([]);
        return forkJoin(plans.map(p => this.tenderService.loadMyTenders(p.id)));
      })
    ).subscribe({
      next: results => {
        const merged = (results as Tender[][]).flat();
        this.allTenders.set(merged);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  navigate(tenderId: string): void {
    this.router.navigate(['/investor/bidding-docs', tenderId]);
  }

  typeLabel(type: string): string {
    const map: Record<string, string> = {
      GOODS: 'Hàng hóa', CONSTRUCTION: 'Xây lắp',
      NON_CONSULTING: 'PV phi TV', CONSULTING: 'Tư vấn',
    };
    return map[type] ?? type;
  }
}
