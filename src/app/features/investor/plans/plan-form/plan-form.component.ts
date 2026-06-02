import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PlanService } from '../plan.service';
import { CreatePlanRequest } from '../../../../core/models/plan.model';

@Component({
  selector: 'app-plan-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="max-w-2xl">
      <div class="flex items-center gap-2 mb-6">
        <a routerLink="/investor/plans" class="text-sm text-gray-500 hover:text-gray-700">← Kế hoạch</a>
        <span class="text-gray-400">/</span>
        <h1 class="text-xl font-semibold text-gray-900">{{ isEdit() ? 'Sửa kế hoạch' : 'Tạo kế hoạch mới' }}</h1>
      </div>

      @if (errorMsg()) {
        <div class="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{{ errorMsg() }}</div>
      }

      <form (ngSubmit)="submit()" #f="ngForm" class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Tên kế hoạch <span class="text-red-500">*</span></label>
          <input type="text" name="name" required [(ngModel)]="form.name"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Năm tài chính</label>
            <input type="number" name="fiscalYear" [(ngModel)]="form.fiscalYear"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tổng ngân sách (VND)</label>
            <input type="number" name="totalBudget" [(ngModel)]="form.totalBudget"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
          <textarea name="description" rows="3" [(ngModel)]="form.description"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"></textarea>
        </div>
        <div class="flex justify-end gap-3 pt-2">
          <a routerLink="/investor/plans"
             class="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Hủy</a>
          <button type="submit" [disabled]="loading() || f.invalid"
            class="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50">
            {{ loading() ? 'Đang lưu...' : (isEdit() ? 'Cập nhật' : 'Tạo mới') }}
          </button>
        </div>
      </form>
    </div>
  `,
})
export class PlanFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private planService = inject(PlanService);

  isEdit = signal(false);
  loading = signal(false);
  errorMsg = signal('');
  planId = signal<string | null>(null);

  form: CreatePlanRequest = { name: '', totalBudget: undefined, fiscalYear: new Date().getFullYear(), description: '' };

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.planId.set(id);
      this.planService.getPlanById(id).subscribe(plan => {
        this.form = { name: plan.name, totalBudget: plan.totalBudget, fiscalYear: plan.fiscalYear, description: plan.description };
      });
    }
  }

  submit(): void {
    this.loading.set(true);
    this.errorMsg.set('');
    const op = this.isEdit()
      ? this.planService.updatePlan(this.planId()!, this.form)
      : this.planService.createPlan(this.form);

    op.subscribe({
      next: () => this.router.navigate(['/investor/plans']),
      error: (err) => {
        this.errorMsg.set(err?.error?.message ?? 'Có lỗi xảy ra');
        this.loading.set(false);
      },
    });
  }
}
