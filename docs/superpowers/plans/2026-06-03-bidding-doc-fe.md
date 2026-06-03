# BiddingDoc (HSMT) Frontend Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Tích hợp Angular 19 frontend để Investor quản lý toàn bộ vòng đời HSMT (tạo, chỉnh sửa, upload file, publish, xem lịch sử).

**Architecture:** Hai route mới (`/investor/bidding-docs` và `/investor/bidding-docs/:tenderId`) với lazy-loaded standalone components. Service dùng Angular Signals để quản lý state. Upload file dùng `HttpClient` trực tiếp với `FormData` (không qua `ApiService` vì cần `multipart/form-data`).

**Tech Stack:** Angular 19 standalone components, Angular Signals, RxJS, Tailwind CSS 4, FormsModule (template-driven), `HttpClient` cho file upload.

---

## File Map

| Action | File |
|--------|------|
| **Create** | `src/app/core/models/bidding-doc.model.ts` |
| **Create** | `src/app/features/investor/bidding-docs/bidding-doc.service.ts` |
| **Create** | `src/app/features/investor/bidding-docs/bidding-doc-list/bidding-doc-list.component.ts` |
| **Create** | `src/app/features/investor/bidding-docs/bidding-doc-detail/bidding-doc-detail.component.ts` |
| **Modify** | `src/app/features/investor/investor.routes.ts` |
| **Modify** | `src/app/features/investor/investor-layout/investor-layout.component.ts` |

---

## Task 1: Data Models

**Files:**
- Create: `src/app/core/models/bidding-doc.model.ts`

- [ ] **Step 1: Tạo file model**

Tạo file `src/app/core/models/bidding-doc.model.ts` với nội dung:

```typescript
export type BiddingDocStatus = 'DRAFT' | 'ACTIVE' | 'SUPERSEDED';

export interface BiddingDocFile {
  id: string;
  fileName: string;
  fileSize: number;
  downloadUrl: string;
  uploadedAt: string;
}

export interface BiddingDoc {
  id: string;
  tenderId: string;
  version: string;
  status: BiddingDocStatus;
  description: string | null;
  technicalRequirements: string | null;
  evaluationCriteria: string | null;
  publishedAt: string | null;
  createdAt: string;
  files: BiddingDocFile[];
}

export interface CreateBiddingDocRequest {
  version: string;
  description?: string;
  technicalRequirements?: string;
  evaluationCriteria?: string;
}

export interface UpdateBiddingDocRequest {
  version?: string;
  description?: string;
  technicalRequirements?: string;
  evaluationCriteria?: string;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/core/models/bidding-doc.model.ts
git commit -m "feat: add BiddingDoc models"
```

---

## Task 2: BiddingDocService

**Files:**
- Create: `src/app/features/investor/bidding-docs/bidding-doc.service.ts`

- [ ] **Step 1: Tạo thư mục và file service**

Tạo thư mục `src/app/features/investor/bidding-docs/`, sau đó tạo file `bidding-doc.service.ts`:

```typescript
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from '../../../core/services/api.service';
import { BiddingDoc, CreateBiddingDocRequest, UpdateBiddingDocRequest } from '../../../core/models/bidding-doc.model';

interface ApiResponse<T> {
  status: number;
  message: string;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class BiddingDocService {
  private api = inject(ApiService);
  private http = inject(HttpClient);
  private readonly base = 'http://localhost:8080';

  docs = signal<BiddingDoc[]>([]);

  getByTender(tenderId: string): Observable<BiddingDoc[]> {
    return this.api.get<BiddingDoc[]>(`/api/investor/bidding-docs/tenders/${tenderId}`).pipe(
      tap(docs => this.docs.set(docs))
    );
  }

  getById(id: string): Observable<BiddingDoc> {
    return this.api.get<BiddingDoc>(`/api/investor/bidding-docs/${id}`);
  }

  create(tenderId: string, dto: CreateBiddingDocRequest): Observable<BiddingDoc> {
    return this.api.post<BiddingDoc>(`/api/investor/bidding-docs/tenders/${tenderId}`, dto).pipe(
      tap(doc => this.docs.update(list => [doc, ...list]))
    );
  }

  update(id: string, dto: UpdateBiddingDocRequest): Observable<BiddingDoc> {
    return this.api.put<BiddingDoc>(`/api/investor/bidding-docs/${id}`, dto).pipe(
      tap(updated => this.docs.update(list => list.map(d => d.id === id ? updated : d)))
    );
  }

  uploadFile(id: string, file: File): Observable<BiddingDoc> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ApiResponse<BiddingDoc>>(
      `${this.base}/api/investor/bidding-docs/${id}/files`,
      formData
    ).pipe(
      map(r => r.data),
      tap(updated => this.docs.update(list => list.map(d => d.id === id ? updated : d)))
    );
  }

  deleteFile(id: string, fileId: string): Observable<BiddingDoc> {
    return this.http.delete<ApiResponse<BiddingDoc>>(
      `${this.base}/api/investor/bidding-docs/${id}/files/${fileId}`
    ).pipe(
      map(r => r.data),
      tap(updated => this.docs.update(list => list.map(d => d.id === id ? updated : d)))
    );
  }

  publish(id: string): Observable<BiddingDoc> {
    return this.api.post<BiddingDoc>(`/api/investor/bidding-docs/${id}/publish`, {}).pipe(
      tap(updated => this.docs.update(list => list.map(d => d.id === id ? updated : d).map(d =>
        d.status === 'ACTIVE' && d.id !== id ? { ...d, status: 'SUPERSEDED' as const } : d
      )))
    );
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/features/investor/bidding-docs/bidding-doc.service.ts
git commit -m "feat: add BiddingDocService with signal state"
```

---

## Task 3: BiddingDocListComponent

**Files:**
- Create: `src/app/features/investor/bidding-docs/bidding-doc-list/bidding-doc-list.component.ts`

- [ ] **Step 1: Tạo thư mục và component**

Tạo thư mục `src/app/features/investor/bidding-docs/bidding-doc-list/`, sau đó tạo file `bidding-doc-list.component.ts`:

```typescript
import { Component, OnInit, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TenderService } from '../../tenders/tender.service';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';
import { PlanService } from '../../plans/plan.service';

const TYPE_LABEL: Record<string, string> = {
  GOODS: 'Hàng hóa',
  CONSTRUCTION: 'Xây lắp',
  NON_CONSULTING: 'PV phi TV',
  CONSULTING: 'Tư vấn',
};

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
    } @else if (tenders().length === 0) {
      <p class="text-gray-500 text-sm">Chưa có gói thầu nào.</p>
    } @else {
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 divide-y divide-gray-200">
        @for (tender of tenders(); track tender.id) {
          <div class="flex items-center justify-between px-5 py-4 hover:bg-gray-50">
            <div>
              <div class="flex items-center gap-3">
                <span class="font-mono text-xs text-gray-500">{{ tender.code }}</span>
                <span class="font-medium text-gray-900 text-sm">{{ tender.name }}</span>
                <app-status-badge [status]="tender.status" />
              </div>
              <p class="text-xs text-gray-400 mt-1">{{ TYPE_LABEL[tender.type] ?? tender.type }}</p>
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

  TYPE_LABEL = TYPE_LABEL;
  loading = signal(true);
  tenders = this.tenderService.tenders;

  ngOnInit(): void {
    this.planService.loadMyPlans().subscribe({
      next: plans => {
        if (plans.length === 0) {
          this.loading.set(false);
          return;
        }
        const allTenderCalls = plans.map(p =>
          this.tenderService.loadMyTenders(p.id)
        );
        let completed = 0;
        const allTenders: import('../../../../core/models/tender.model').Tender[] = [];
        allTenderCalls.forEach(obs => {
          obs.subscribe({
            next: ts => allTenders.push(...ts),
            complete: () => {
              completed++;
              if (completed === plans.length) {
                this.tenderService.tenders.set(allTenders);
                this.loading.set(false);
              }
            },
          });
        });
      },
      error: () => this.loading.set(false),
    });
  }

  navigate(tenderId: string): void {
    this.router.navigate(['/investor/bidding-docs', tenderId]);
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/app/features/investor/bidding-docs/bidding-doc-list/bidding-doc-list.component.ts
git commit -m "feat: add BiddingDocListComponent (tender picker)"
```

---

## Task 4: BiddingDocDetailComponent

**Files:**
- Create: `src/app/features/investor/bidding-docs/bidding-doc-detail/bidding-doc-detail.component.ts`

- [ ] **Step 1: Tạo thư mục và component**

Tạo thư mục `src/app/features/investor/bidding-docs/bidding-doc-detail/`, sau đó tạo file `bidding-doc-detail.component.ts`:

```typescript
import { Component, OnInit, inject, signal, computed, ViewChild, ElementRef } from '@angular/core';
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
      <!-- Header -->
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

        <!-- ACTIVE section -->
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

        <!-- DRAFT section -->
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

            <!-- File upload -->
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
          <!-- No draft — show create button -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6 text-center">
            <p class="text-sm text-gray-500 mb-3">Chưa có phiên bản nháp.</p>
            <button (click)="createNewDraft()" [disabled]="creating()"
              class="px-4 py-2 text-sm text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50">
              {{ creating() ? 'Đang tạo...' : '+ Tạo phiên bản mới' }}
            </button>
          </div>
        }

        <!-- History section -->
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
  tender = computed(() =>
    this.tenderService.tenders().find(t => t.id === this.tenderId())
  );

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
      this.tenderService.loadMyTenders('').subscribe();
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
```

- [ ] **Step 2: Commit**

```bash
git add src/app/features/investor/bidding-docs/bidding-doc-detail/bidding-doc-detail.component.ts
git commit -m "feat: add BiddingDocDetailComponent"
```

---

## Task 5: Routes & Menu

**Files:**
- Modify: `src/app/features/investor/investor.routes.ts`
- Modify: `src/app/features/investor/investor-layout/investor-layout.component.ts`

- [ ] **Step 1: Thêm routes vào `investor.routes.ts`**

Mở file `src/app/features/investor/investor.routes.ts`. Thêm 2 routes vào mảng `children` (sau route `tenders/:id/edit`):

```typescript
{
  path: 'bidding-docs',
  loadComponent: () => import('./bidding-docs/bidding-doc-list/bidding-doc-list.component').then(m => m.BiddingDocListComponent),
},
{
  path: 'bidding-docs/:tenderId',
  loadComponent: () => import('./bidding-docs/bidding-doc-detail/bidding-doc-detail.component').then(m => m.BiddingDocDetailComponent),
},
```

File sau khi sửa sẽ có mảng `children` như sau:

```typescript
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
```

- [ ] **Step 2: Thêm menu item vào `investor-layout.component.ts`**

Mở file `src/app/features/investor/investor-layout/investor-layout.component.ts`. Trong `<nav>`, thêm item HSMT **sau** item "Kế hoạch LCNT":

```html
<a routerLink="/investor/bidding-docs" routerLinkActive="bg-blue-50 text-blue-700"
   class="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
  HSMT
</a>
```

Sau khi sửa, block `<nav>` trông như sau:

```html
<nav class="flex-1 px-3 py-4 space-y-1">
  <a routerLink="/investor/plans" routerLinkActive="bg-blue-50 text-blue-700"
     class="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
    Kế hoạch LCNT
  </a>
  <a routerLink="/investor/bidding-docs" routerLinkActive="bg-blue-50 text-blue-700"
     class="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
    HSMT
  </a>
</nav>
```

- [ ] **Step 3: Commit**

```bash
git add src/app/features/investor/investor.routes.ts src/app/features/investor/investor-layout/investor-layout.component.ts
git commit -m "feat: add bidding-docs routes and menu item"
```

---

## Task 6: Smoke Test & Verify

- [ ] **Step 1: Chạy dev server**

```bash
cd d:\procurement-fe
npm start
```

Chờ output: `Application bundle generation complete.`

- [ ] **Step 2: Kiểm tra menu**

Mở browser tại `http://localhost:4200`. Login với `investor@procurement.com`. Kiểm tra sidebar có item "HSMT".

- [ ] **Step 3: Kiểm tra list page**

Click "HSMT" trong menu. URL chuyển sang `/investor/bidding-docs`. Kiểm tra danh sách tenders hiển thị đúng với nút "Quản lý HSMT →".

- [ ] **Step 4: Kiểm tra detail page**

Click "Quản lý HSMT →" trên 1 tender. URL chuyển sang `/investor/bidding-docs/:tenderId`. Kiểm tra:
- Tender code + name hiển thị đúng ở header
- Nếu chưa có HSMT: hiện nút "Tạo phiên bản mới"
- Click "Tạo phiên bản mới": section DRAFT xuất hiện với form

- [ ] **Step 5: Kiểm tra create + update**

Trong section DRAFT: điền version, mô tả, yêu cầu KT, tiêu chí. Click "Lưu". Không có error.

- [ ] **Step 6: Kiểm tra upload file**

Click "+ Tải lên file", chọn file PDF nhỏ. File xuất hiện trong danh sách sau khi upload xong.

- [ ] **Step 7: Kiểm tra publish**

Click "Publish". Confirm dialog xuất hiện. Nhấn "Xác nhận". Section DRAFT biến thành ACTIVE (màu xanh). Section "Phiên bản nháp" biến mất, nút "Tạo phiên bản mới" xuất hiện.

- [ ] **Step 8: Commit final**

```bash
git add .
git commit -m "feat: BiddingDoc (HSMT) frontend complete"
```

---

## Self-Review Checklist

- [x] **Spec coverage:**
  - Tạo HSMT → Task 4 (`createNewDraft`)
  - Upload file → Task 4 (`onFileSelected`)
  - Xóa file → Task 4 (`deleteFile`)
  - Publish → Task 4 (`publishDraft`)
  - Xem lịch sử → Task 4 (history section)
  - Chỉnh sửa DRAFT → Task 4 (`saveDraft`)
  - Chọn tender → Task 3 (BiddingDocListComponent)
  - Menu + routes → Task 5

- [x] **Placeholder scan:** Không có TBD/TODO trong code. Tất cả method body đầy đủ.

- [x] **Type consistency:**
  - `BiddingDoc`, `BiddingDocFile`, `CreateBiddingDocRequest`, `UpdateBiddingDocRequest` — định nghĩa Task 1, dùng nhất quán Task 2, 4.
  - `BiddingDocService.docs` signal — định nghĩa Task 2, computed trong Task 4 (`draft`, `active`, `history`).
  - `uploadFile(id, file)` — định nghĩa Task 2, gọi Task 4 đúng signature.
  - `deleteFile(id, fileId)` — định nghĩa Task 2, gọi Task 4 đúng signature.
