import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { PlanService } from '../plan.service';
import { Plan, PlanStatus } from '../../../../core/models/plan.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';

const STATUS_TRANSITIONS: Record<PlanStatus, PlanStatus[]> = {
  DRAFT: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['COMPLETED', 'CANCELLED'],
  COMPLETED: [],
  CANCELLED: [],
};

@Component({
  selector: 'app-plan-list',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DatePipe, StatusBadgeComponent],
  template: `
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-xl font-semibold text-gray-900">Kế hoạch lựa chọn nhà thầu</h1>
      <a routerLink="/investor/plans/new"
         class="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700">
        + Tạo kế hoạch
      </a>
    </div>

    @if (loading()) {
      <p class="text-gray-500 text-sm">Đang tải...</p>
    } @else if (planService.plans().length === 0) {
      <p class="text-gray-500 text-sm">Chưa có kế hoạch nào.</p>
    } @else {
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200 text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mã</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên kế hoạch</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Năm</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tổng ngân sách</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            @for (plan of planService.plans(); track plan.id) {
              <tr class="hover:bg-gray-50">
                <td class="px-4 py-3 font-mono text-xs text-gray-600">{{ plan.code }}</td>
                <td class="px-4 py-3 font-medium text-gray-900">{{ plan.name }}</td>
                <td class="px-4 py-3 text-gray-600">{{ plan.fiscalYear }}</td>
                <td class="px-4 py-3 text-gray-600">{{ plan.totalBudget | currency:'VND':'symbol':'1.0-0' }}</td>
                <td class="px-4 py-3"><app-status-badge [status]="plan.status" /></td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <a [routerLink]="['/investor/plans', plan.id, 'tenders']"
                       class="text-blue-600 hover:underline text-xs">Gói thầu</a>
                    @if (plan.status === 'DRAFT') {
                      <a [routerLink]="['/investor/plans', plan.id, 'edit']"
                         class="text-gray-600 hover:underline text-xs">Sửa</a>
                    }
                    @for (next of nextStatuses(plan.status); track next) {
                      <button (click)="changeStatus(plan, next)"
                        class="text-xs px-2 py-0.5 rounded border border-gray-300 hover:bg-gray-100">
                        → {{ statusLabel(next) }}
                      </button>
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class PlanListComponent implements OnInit {
  planService = inject(PlanService);
  loading = signal(true);

  ngOnInit(): void {
    this.planService.loadMyPlans().subscribe({ complete: () => this.loading.set(false) });
  }

  nextStatuses(current: PlanStatus): PlanStatus[] {
    return STATUS_TRANSITIONS[current] ?? [];
  }

  statusLabel(s: PlanStatus): string {
    const map: Record<PlanStatus, string> = {
      DRAFT: 'Bản nháp', IN_PROGRESS: 'Thực hiện', COMPLETED: 'Hoàn thành', CANCELLED: 'Hủy',
    };
    return map[s];
  }

  changeStatus(plan: Plan, status: PlanStatus): void {
    this.planService.changeStatus(plan.id, status).subscribe();
  }
}
