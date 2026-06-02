import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TenderService } from '../tender.service';
import { CreateTenderRequest, TenderMethod, TenderType } from '../../../../core/models/tender.model';

@Component({
  selector: 'app-tender-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="max-w-2xl">
      <div class="flex items-center gap-2 mb-6">
        <a [routerLink]="['/investor/plans', planId(), 'tenders']" class="text-sm text-gray-500 hover:text-gray-700">← Gói thầu</a>
        <span class="text-gray-400">/</span>
        <h1 class="text-xl font-semibold text-gray-900">{{ isEdit() ? 'Sửa gói thầu' : 'Tạo gói thầu mới' }}</h1>
      </div>

      @if (errorMsg()) {
        <div class="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{{ errorMsg() }}</div>
      }

      <form (ngSubmit)="submit()" #f="ngForm" class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Tên gói thầu <span class="text-red-500">*</span></label>
          <input type="text" name="name" required [(ngModel)]="form.name"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Loại gói thầu <span class="text-red-500">*</span></label>
            <select name="type" required [(ngModel)]="form.type"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
              <option value="">-- Chọn --</option>
              <option value="GOODS">Hàng hóa</option>
              <option value="CONSTRUCTION">Xây lắp</option>
              <option value="NON_CONSULTING">PV phi tư vấn</option>
              <option value="CONSULTING">Tư vấn</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Hình thức LCNT <span class="text-red-500">*</span></label>
            <select name="method" required [(ngModel)]="form.method"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none">
              <option value="">-- Chọn --</option>
              <option value="OPEN_BIDDING">Đấu thầu rộng rãi</option>
              <option value="COMPETITIVE_QUOTE">Chào hàng cạnh tranh</option>
              <option value="DIRECT">Chỉ định thầu</option>
            </select>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">GTDTHT (VND)</label>
            <input type="number" name="estimatedValue" [(ngModel)]="form.estimatedValue"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Thời gian HĐ (ngày)</label>
            <input type="number" name="contractDuration" [(ngModel)]="form.contractDuration"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Hạn nộp hồ sơ</label>
          <input type="datetime-local" name="bidDeadline" [(ngModel)]="form.bidDeadline"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
        </div>
        <div class="flex justify-end gap-3 pt-2">
          <a [routerLink]="['/investor/plans', planId(), 'tenders']"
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
export class TenderFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private tenderService = inject(TenderService);

  isEdit = signal(false);
  loading = signal(false);
  errorMsg = signal('');
  tenderId = signal<string | null>(null);
  planId = signal('');

  form: CreateTenderRequest = {
    planId: '',
    name: '',
    type: '' as TenderType,
    method: '' as TenderMethod,
    estimatedValue: undefined,
    bidDeadline: undefined,
    contractDuration: undefined,
  };

  ngOnInit(): void {
    const pid = this.route.snapshot.paramMap.get('planId');
    const tid = this.route.snapshot.paramMap.get('id');

    if (tid) {
      this.isEdit.set(true);
      this.tenderId.set(tid);
      this.tenderService.getTenderById(tid).subscribe(tender => {
        this.planId.set(tender.planId);
        this.form = {
          planId: tender.planId,
          name: tender.name,
          type: tender.type,
          method: tender.method,
          estimatedValue: tender.estimatedValue,
          bidDeadline: tender.bidDeadline?.substring(0, 16),
          contractDuration: tender.contractDuration,
        };
      });
    } else if (pid) {
      this.planId.set(pid);
      this.form.planId = pid;
    }
  }

  submit(): void {
    this.loading.set(true);
    this.errorMsg.set('');
    const op = this.isEdit()
      ? this.tenderService.updateTender(this.tenderId()!, {
          name: this.form.name, type: this.form.type, method: this.form.method,
          estimatedValue: this.form.estimatedValue, bidDeadline: this.form.bidDeadline,
          contractDuration: this.form.contractDuration,
        })
      : this.tenderService.createTender(this.form);

    op.subscribe({
      next: () => this.router.navigate(['/investor/plans', this.planId(), 'tenders']),
      error: (err) => {
        this.errorMsg.set(err?.error?.message ?? 'Có lỗi xảy ra');
        this.loading.set(false);
      },
    });
  }
}
