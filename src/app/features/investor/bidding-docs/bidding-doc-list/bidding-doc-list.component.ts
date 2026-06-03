import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { BiddingDocService } from '../bidding-doc.service';
import { TenderService } from '../../tenders/tender.service';
import { PlanService } from '../../plans/plan.service';
import { Tender } from '../../../../core/models/tender.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-bidding-doc-list',
  standalone: true,
  imports: [FormsModule, StatusBadgeComponent],
  template: `
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-xl font-semibold text-gray-900">Hồ sơ mời thầu (HSMT)</h1>
      <button (click)="openModal()"
        class="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700">
        + Lập HSMT
      </button>
    </div>

    <!-- Tìm kiếm HSMT đã lập -->
    <div class="mb-4">
      <input
        type="text"
        [(ngModel)]="searchQuery"
        placeholder="Tìm theo tên hoặc mã gói thầu..."
        class="w-full max-w-sm rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
    </div>

    @if (loading()) {
      <p class="text-gray-500 text-sm">Đang tải...</p>
    } @else if (filteredDocs().length === 0) {
      <p class="text-gray-500 text-sm">
        {{ searchQuery ? 'Không tìm thấy kết quả.' : 'Chưa có hồ sơ mời thầu nào.' }}
      </p>
    } @else {
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200 text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Mã gói thầu</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tên gói thầu</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phiên bản</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày publish</th>
              <th class="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            @for (doc of filteredDocs(); track doc.id) {
              <tr class="hover:bg-gray-50">
                <td class="px-4 py-3 font-mono text-xs text-gray-600">{{ doc.tenderCode }}</td>
                <td class="px-4 py-3 font-medium text-gray-900">{{ doc.tenderName }}</td>
                <td class="px-4 py-3 text-gray-600">v{{ doc.version }}</td>
                <td class="px-4 py-3"><app-status-badge [status]="doc.status" /></td>
                <td class="px-4 py-3 text-gray-500 text-xs">{{ formatDate(doc.publishedAt) }}</td>
                <td class="px-4 py-3 text-right">
                  <button (click)="navigate(doc.tenderId)"
                    class="text-blue-600 hover:underline text-xs">Xem →</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    <!-- Modal lập HSMT -->
    @if (showModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
           (click)="closeModal()">
        <div class="bg-white rounded-lg shadow-xl w-full max-w-lg mx-4"
             (click)="$event.stopPropagation()">
          <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 class="text-base font-semibold text-gray-900">Chọn gói thầu để lập HSMT</h2>
            <button (click)="closeModal()" class="text-gray-400 hover:text-gray-600 text-lg leading-none">✕</button>
          </div>

          <div class="px-6 py-4">
            <input
              type="text"
              [(ngModel)]="modalSearchQuery"
              placeholder="Tìm theo tên hoặc mã gói thầu..."
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none mb-4" />

            @if (loadingTenders()) {
              <p class="text-gray-500 text-sm text-center py-4">Đang tải...</p>
            } @else if (filteredInitTenders().length === 0) {
              <p class="text-gray-500 text-sm text-center py-4">
                {{ modalSearchQuery ? 'Không tìm thấy kết quả.' : 'Không có gói thầu nào ở trạng thái Lập HSMT.' }}
              </p>
            } @else {
              <div class="divide-y divide-gray-100 max-h-72 overflow-y-auto">
                @for (tender of filteredInitTenders(); track tender.id) {
                  <div class="flex items-center justify-between py-3 hover:bg-gray-50 px-1 cursor-pointer"
                       (click)="selectTender(tender.id)">
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="font-mono text-xs text-gray-500">{{ tender.code }}</span>
                        <span class="text-sm font-medium text-gray-900">{{ tender.name }}</span>
                      </div>
                      <p class="text-xs text-gray-400 mt-0.5">{{ typeLabel(tender.type) }}</p>
                    </div>
                    <app-status-badge [status]="tender.status" />
                  </div>
                }
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class BiddingDocListComponent implements OnInit {
  private router = inject(Router);
  private biddingDocService = inject(BiddingDocService);
  private tenderService = inject(TenderService);
  private planService = inject(PlanService);

  loading = signal(true);
  loadingTenders = signal(false);
  showModal = signal(false);
  searchQuery = '';
  modalSearchQuery = '';
  initTenders = signal<Tender[]>([]);

  filteredDocs = computed(() => {
    const q = this.searchQuery.trim().toLowerCase();
    const docs = this.biddingDocService.allDocs();
    if (!q) return docs;
    return docs.filter(d =>
      d.tenderCode.toLowerCase().includes(q) ||
      d.tenderName.toLowerCase().includes(q)
    );
  });

  filteredInitTenders = computed(() => {
    const q = this.modalSearchQuery.trim().toLowerCase();
    const tenders = this.initTenders();
    if (!q) return tenders;
    return tenders.filter(t =>
      t.code.toLowerCase().includes(q) ||
      t.name.toLowerCase().includes(q)
    );
  });

  ngOnInit(): void {
    this.biddingDocService.getAll().subscribe({
      complete: () => this.loading.set(false),
      error: () => this.loading.set(false),
    });
  }

  openModal(): void {
    this.modalSearchQuery = '';
    this.showModal.set(true);
    this.loadingTenders.set(true);
    this.planService.loadMyPlans().pipe(
      switchMap(plans => {
        if (plans.length === 0) return of([]);
        return forkJoin(plans.map(p => this.tenderService.loadMyTenders(p.id)));
      })
    ).subscribe({
      next: results => {
        const all = (results as Tender[][]).flat();
        this.initTenders.set(all.filter(t => t.status === 'INIT_MT'));
        this.loadingTenders.set(false);
      },
      error: () => this.loadingTenders.set(false),
    });
  }

  closeModal(): void {
    this.showModal.set(false);
  }

  selectTender(tenderId: string): void {
    this.closeModal();
    this.router.navigate(['/investor/bidding-docs', tenderId]);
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

  formatDate(dateStr: string | null): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('vi-VN');
  }
}
