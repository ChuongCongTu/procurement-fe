import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { TenderService } from '../tender.service';
import { Tender, TenderStatus } from '../../../../core/models/tender.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';

const STATUS_TRANSITIONS: Record<TenderStatus, TenderStatus[]> = {
  NEW: ['INIT_MT', 'CANCEL_BID'],
  INIT_MT: ['PUB_MT', 'CANCEL_BID'],
  PUB_MT: ['OPEN_BID', 'CANCEL_BID'],
  OPEN_BID: ['PUB_KQLCNT', 'CANCEL_BID'],
  PUB_KQLCNT: [],
  CANCEL_BID: [],
};

const STATUS_LABEL: Record<TenderStatus, string> = {
  NEW: 'Mới', INIT_MT: 'Lập HSMT', PUB_MT: 'Phát hành HSMT',
  OPEN_BID: 'Mở thầu', PUB_KQLCNT: 'Công bố KQ', CANCEL_BID: 'Hủy thầu',
};

@Component({
  selector: 'app-tender-list',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="flex items-center justify-between mb-6">
      <div>
        <a routerLink="/investor/plans" class="text-sm text-gray-500 hover:text-gray-700">← Kế hoạch</a>
        <h1 class="text-xl font-semibold text-gray-900 mt-1">Gói thầu</h1>
      </div>
      <a [routerLink]="['/investor/plans', planId(), 'tenders', 'new']"
         class="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700">
        + Tạo gói thầu
      </a>
    </div>

    @if (loading()) {
      <p class="text-gray-500 text-sm">Đang tải...</p>
    } @else if (tenderService.tenders().length === 0) {
      <p class="text-gray-500 text-sm">Chưa có gói thầu nào.</p>
    } @else {
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200 text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mã</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên gói thầu</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Loại</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">GTDTHT</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            @for (tender of tenderService.tenders(); track tender.id) {
              <tr class="hover:bg-gray-50">
                <td class="px-4 py-3 font-mono text-xs text-gray-600">{{ tender.code }}</td>
                <td class="px-4 py-3 font-medium text-gray-900">{{ tender.name }}</td>
                <td class="px-4 py-3 text-gray-600">{{ typeLabel(tender.type) }}</td>
                <td class="px-4 py-3 text-gray-600">{{ tender.estimatedValue | currency:'VND':'symbol':'1.0-0' }}</td>
                <td class="px-4 py-3"><app-status-badge [status]="tender.status" /></td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2 flex-wrap">
                    @if (tender.status === 'NEW') {
                      <a [routerLink]="['/investor/tenders', tender.id, 'edit']"
                         class="text-gray-600 hover:underline text-xs">Sửa</a>
                      <button (click)="confirmDelete(tender)"
                        class="text-red-600 hover:underline text-xs">Xóa</button>
                    }
                    @for (next of nextStatuses(tender.status); track next) {
                      <button (click)="changeStatus(tender, next)"
                        class="text-xs px-2 py-0.5 rounded border border-gray-300 hover:bg-gray-100">
                        → {{ STATUS_LABEL[next] }}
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

    <app-confirm-dialog
      [visible]="showConfirm()"
      title="Xóa gói thầu"
      message="Bạn có chắc muốn xóa gói thầu này không?"
      (confirmed)="deleteConfirmed()"
      (cancel)="showConfirm.set(false)"
    />
  `,
})
export class TenderListComponent implements OnInit {
  tenderService = inject(TenderService);
  private route = inject(ActivatedRoute);

  STATUS_LABEL = STATUS_LABEL;
  loading = signal(true);
  showConfirm = signal(false);
  planId = signal('');
  private pendingDeleteId = signal<string | null>(null);

  ngOnInit(): void {
    const pid = this.route.snapshot.paramMap.get('planId')!;
    this.planId.set(pid);
    this.tenderService.loadMyTenders(pid).subscribe({ complete: () => this.loading.set(false) });
  }

  nextStatuses(current: TenderStatus): TenderStatus[] {
    return STATUS_TRANSITIONS[current] ?? [];
  }

  typeLabel(type: string): string {
    const map: Record<string, string> = {
      GOODS: 'Hàng hóa', CONSTRUCTION: 'Xây lắp',
      NON_CONSULTING: 'PV phi TV', CONSULTING: 'Tư vấn',
    };
    return map[type] ?? type;
  }

  changeStatus(tender: Tender, status: TenderStatus): void {
    this.tenderService.changeStatus(tender.id, status).subscribe();
  }

  confirmDelete(tender: Tender): void {
    this.pendingDeleteId.set(tender.id);
    this.showConfirm.set(true);
  }

  deleteConfirmed(): void {
    const id = this.pendingDeleteId();
    if (!id) return;
    this.tenderService.deleteTender(id).subscribe({ complete: () => this.showConfirm.set(false) });
  }
}
