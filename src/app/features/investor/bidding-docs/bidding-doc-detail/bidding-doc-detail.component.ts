import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BiddingDocService } from '../bidding-doc.service';
import { TenderService } from '../../tenders/tender.service';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { CreateBiddingDocRequest, UpdateBiddingDocRequest } from '../../../../core/models/bidding-doc.model';

@Component({
  selector: 'app-bidding-doc-detail',
  standalone: true,
  imports: [RouterLink, FormsModule, ConfirmDialogComponent],
  template: `
    <div class="max-w-3xl">
      <div class="flex items-center gap-2 mb-6">
        <a routerLink="/investor/bidding-docs" class="text-sm text-gray-500 hover:text-gray-700">← HSMT</a>
        <span class="text-gray-400">/</span>
        <h1 class="text-xl font-semibold text-gray-900">
          {{ tender()?.code }} — {{ tender()?.name }}
        </h1>
      </div>

      @if (loading()) {
        <p class="text-gray-500 text-sm">Đang tải...</p>
      } @else {

        @if (active()) {
          <div class="bg-white rounded-lg shadow-sm border border-green-200 p-6 mb-6">
            <div class="flex items-center justify-between mb-3">
              <h2 class="text-sm font-semibold text-green-700 uppercase tracking-wide">Phiên bản đang hiệu lực</h2>
              <span class="text-xs text-gray-500">v{{ active()!.version }} · Publish {{ formatDate(active()!.publishedAt) }}</span>
            </div>
            @if (active()!.description) {
              <div class="mb-2">
                <span class="text-xs font-medium text-gray-500">Mô tả:</span>
                <p class="text-sm text-gray-800 mt-0.5 whitespace-pre-wrap">{{ active()!.description }}</p>
              </div>
            }
            @if (active()!.technicalRequirements) {
              <div class="mb-2">
                <span class="text-xs font-medium text-gray-500">Yêu cầu kỹ thuật:</span>
                <p class="text-sm text-gray-800 mt-0.5 whitespace-pre-wrap">{{ active()!.technicalRequirements }}</p>
              </div>
            }
            @if (active()!.evaluationCriteria) {
              <div class="mb-2">
                <span class="text-xs font-medium text-gray-500">Tiêu chí đánh giá:</span>
                <p class="text-sm text-gray-800 mt-0.5 whitespace-pre-wrap">{{ active()!.evaluationCriteria }}</p>
              </div>
            }
            @if (active()!.files.length > 0) {
              <div class="mt-3 border-t border-gray-100 pt-3">
                <p class="text-xs font-medium text-gray-500 mb-2">Files:</p>
                <div class="flex flex-wrap gap-2">
                  @for (f of active()!.files; track f.id) {
                    <a [href]="f.downloadUrl" target="_blank"
                       class="inline-flex items-center gap-1 px-3 py-1 text-xs text-blue-600 border border-blue-200 rounded-full hover:bg-blue-50">
                      ↓ {{ f.fileName }}
                    </a>
                  }
                </div>
              </div>
            }
          </div>
        }

        @if (draft()) {
          <div class="bg-white rounded-lg shadow-sm border border-yellow-200 p-6 mb-6">
            <h2 class="text-sm font-semibold text-yellow-700 uppercase tracking-wide mb-4">Phiên bản nháp</h2>

            @if (saveError()) {
              <div class="mb-3 rounded-md bg-red-50 p-3 text-sm text-red-700">{{ saveError() }}</div>
            }

            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Phiên bản <span class="text-red-500">*</span></label>
                <input type="text" [(ngModel)]="draftForm.version" name="version"
                  class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
                <textarea rows="3" [(ngModel)]="draftForm.description" name="description"
                  class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"></textarea>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Yêu cầu kỹ thuật</label>
                <textarea rows="4" [(ngModel)]="draftForm.technicalRequirements" name="technicalRequirements"
                  class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"></textarea>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Tiêu chí đánh giá</label>
                <textarea rows="4" [(ngModel)]="draftForm.evaluationCriteria" name="evaluationCriteria"
                  class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none"></textarea>
              </div>
            </div>

            <div class="flex justify-end gap-3 mt-4">
              <button (click)="saveDraft()" [disabled]="saving()"
                class="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50">
                {{ saving() ? 'Đang lưu...' : 'Lưu' }}
              </button>
              <button (click)="showPublishConfirm.set(true)" [disabled]="saving()"
                class="px-4 py-2 text-sm text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50">
                Publish
              </button>
            </div>

            <div class="mt-5 border-t border-gray-100 pt-4">
              <p class="text-sm font-medium text-gray-700 mb-3">Files đính kèm</p>
              @if (draft()!.files.length > 0) {
                <div class="space-y-2 mb-3">
                  @for (f of draft()!.files; track f.id) {
                    <div class="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-md border border-gray-200">
                      <div class="flex items-center gap-2">
                        <span class="text-sm text-gray-700">{{ f.fileName }}</span>
                        <span class="text-xs text-gray-400">({{ formatFileSize(f.fileSize) }})</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <a [href]="f.downloadUrl" target="_blank" class="text-xs text-blue-600 hover:underline">↓</a>
                        <button (click)="deleteFile(f.id)" [disabled]="uploading()"
                          class="text-xs text-red-500 hover:underline disabled:opacity-50">✕</button>
                      </div>
                    </div>
                  }
                </div>
              }
              <div>
                <input #fileInput type="file" class="hidden" (change)="onFileSelected($event)" />
                <button (click)="fileInput.click()" [disabled]="uploading()"
                  class="px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50">
                  {{ uploading() ? 'Đang tải lên...' : '+ Tải lên file' }}
                </button>
              </div>
            </div>
          </div>
        } @else {
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6 text-center">
            <p class="text-sm text-gray-500 mb-3">Chưa có phiên bản nháp.</p>
            <button (click)="createNewDraft()" [disabled]="creating()"
              class="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50">
              {{ creating() ? 'Đang tạo...' : '+ Tạo phiên bản mới' }}
            </button>
          </div>
        }

        @if (history().length > 0) {
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h2 class="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Lịch sử phiên bản</h2>
            <div class="space-y-2">
              @for (doc of history(); track doc.id) {
                <div class="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <span class="text-sm text-gray-700">v{{ doc.version }}</span>
                    <span class="ml-2 text-xs text-gray-400">{{ formatDate(doc.publishedAt) }}</span>
                  </div>
                  <span class="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">Đã thay thế</span>
                </div>
              }
            </div>
          </div>
        }
      }
    </div>

    <app-confirm-dialog
      [visible]="showPublishConfirm()"
      title="Publish HSMT"
      message="Publish phiên bản này sẽ thay thế bản đang hiệu lực (nếu có). Bạn có chắc không?"
      (confirmed)="publishDraft()"
      (cancel)="showPublishConfirm.set(false)"
    />
  `,
})
export class BiddingDocDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private biddingDocService = inject(BiddingDocService);
  private tenderService = inject(TenderService);

  loading = signal(true);
  saving = signal(false);
  uploading = signal(false);
  creating = signal(false);
  saveError = signal('');
  showPublishConfirm = signal(false);

  tenderId = signal('');
  tender = computed(() => this.tenderService.tenders().find(t => t.id === this.tenderId()));

  draft = computed(() => this.biddingDocService.docs().find(d => d.status === 'DRAFT'));
  active = computed(() => this.biddingDocService.docs().find(d => d.status === 'ACTIVE'));
  history = computed(() => this.biddingDocService.docs().filter(d => d.status === 'SUPERSEDED'));

  draftForm: UpdateBiddingDocRequest = {
    version: '',
    description: '',
    technicalRequirements: '',
    evaluationCriteria: '',
  };

  ngOnInit(): void {
    const tid = this.route.snapshot.paramMap.get('tenderId')!;
    this.tenderId.set(tid);

    this.biddingDocService.getByTender(tid).subscribe({
      next: () => {
        this.syncDraftForm();
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });

    if (this.tenderService.tenders().length === 0) {
      this.tenderService.loadMyTenders(tid).subscribe();
    }
  }

  private syncDraftForm(): void {
    const d = this.draft();
    if (d) {
      this.draftForm = {
        version: d.version,
        description: d.description ?? '',
        technicalRequirements: d.technicalRequirements ?? '',
        evaluationCriteria: d.evaluationCriteria ?? '',
      };
    }
  }

  saveDraft(): void {
    const d = this.draft();
    if (!d) return;
    this.saving.set(true);
    this.saveError.set('');
    this.biddingDocService.update(d.id, this.draftForm).subscribe({
      complete: () => this.saving.set(false),
      error: err => {
        this.saveError.set(err?.error?.message ?? 'Có lỗi xảy ra');
        this.saving.set(false);
      },
    });
  }

  createNewDraft(): void {
    this.creating.set(true);
    const dto: CreateBiddingDocRequest = { version: '1.0' };
    this.biddingDocService.create(this.tenderId(), dto).subscribe({
      next: () => {
        this.syncDraftForm();
        this.creating.set(false);
      },
      error: () => this.creating.set(false),
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const d = this.draft();
    if (!d) return;
    this.uploading.set(true);
    this.biddingDocService.uploadFile(d.id, file).subscribe({
      complete: () => {
        this.uploading.set(false);
        input.value = '';
      },
      error: () => this.uploading.set(false),
    });
  }

  deleteFile(fileId: string): void {
    const d = this.draft();
    if (!d) return;
    this.biddingDocService.deleteFile(d.id, fileId).subscribe();
  }

  publishDraft(): void {
    const d = this.draft();
    if (!d) return;
    this.showPublishConfirm.set(false);
    this.biddingDocService.publish(d.id).subscribe();
  }

  formatDate(dateStr: string | null): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('vi-VN');
  }

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }
}
