# BiddingDoc (HSMT) Frontend Design

**Date:** 2026-06-03  
**Scope:** Angular 19 frontend tích hợp BiddingDoc API — quản lý Hồ sơ mời thầu cho Investor

---

## 1. Context

### Backend API (đã có)

Base path investor: `/api/investor/bidding-docs`  
Base path public: `/api/tenders/public`

| Method | Path | Mô tả |
|--------|------|--------|
| POST | `/api/investor/bidding-docs/tenders/{tenderId}` | Tạo HSMT mới (DRAFT) |
| GET | `/api/investor/bidding-docs/tenders/{tenderId}` | Lấy tất cả versions của tender |
| GET | `/api/investor/bidding-docs/{id}` | Lấy 1 HSMT theo id |
| PUT | `/api/investor/bidding-docs/{id}` | Cập nhật HSMT (chỉ DRAFT) |
| POST | `/api/investor/bidding-docs/{id}/files` | Upload file (chỉ DRAFT) |
| DELETE | `/api/investor/bidding-docs/{id}/files/{fileId}` | Xóa file (chỉ DRAFT) |
| POST | `/api/investor/bidding-docs/{id}/publish` | Publish DRAFT → ACTIVE |
| GET | `/api/tenders/public/{tenderId}/bidding-docs/active` | Public: xem ACTIVE doc |

### Business Rules
- Mỗi tender có nhiều versions HSMT (DRAFT / ACTIVE / SUPERSEDED)
- Tại mỗi thời điểm: tối đa 1 DRAFT + 1 ACTIVE
- Publish DRAFT → ACTIVE: bản ACTIVE cũ tự động → SUPERSEDED
- Upload/xóa file chỉ được khi doc đang DRAFT
- Chỉnh sửa nội dung chỉ được khi doc đang DRAFT

---

## 2. Routing

Thêm vào `investor.routes.ts`:

```
/investor/bidding-docs              → BiddingDocListComponent   (lazy loaded)
/investor/bidding-docs/:tenderId    → BiddingDocDetailComponent (lazy loaded)
```

Menu sidebar trong `investor-layout.component.ts`: thêm item "HSMT" cùng level với "Gói thầu".

---

## 3. File Structure

```
features/investor/bidding-docs/
├── bidding-doc.model.ts
├── bidding-doc.service.ts
├── bidding-doc-list/
│   └── bidding-doc-list.component.ts
└── bidding-doc-detail/
    └── bidding-doc-detail.component.ts
```

---

## 4. Data Models (`bidding-doc.model.ts`)

```typescript
export interface BiddingDoc {
  id: string;
  tenderId: string;
  version: string;
  status: 'DRAFT' | 'ACTIVE' | 'SUPERSEDED';
  description: string | null;
  technicalRequirements: string | null;
  evaluationCriteria: string | null;
  publishedAt: string | null;
  createdAt: string;
  files: BiddingDocFile[];
}

export interface BiddingDocFile {
  id: string;
  fileName: string;
  fileSize: number;
  downloadUrl: string;
  uploadedAt: string;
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

---

## 5. Service (`bidding-doc.service.ts`)

```typescript
@Injectable({ providedIn: 'root' })
export class BiddingDocService {
  private api = inject(ApiService);
  docs = signal<BiddingDoc[]>([]);

  getByTender(tenderId: string): Observable<BiddingDoc[]>
  getById(id: string): Observable<BiddingDoc>
  create(tenderId: string, dto: CreateBiddingDocRequest): Observable<BiddingDoc>
  update(id: string, dto: UpdateBiddingDocRequest): Observable<BiddingDoc>
  uploadFile(id: string, file: File): Observable<BiddingDoc>
  deleteFile(id: string, fileId: string): Observable<BiddingDoc>
  publish(id: string): Observable<BiddingDoc>
}
```

**State pattern:** `docs` signal chứa tất cả versions của tender đang xem. Mỗi action (create/update/upload/delete/publish) nhận response mới từ API và `update()` signal để sync.

**Upload:** `uploadFile` dùng `FormData`, append `file` key, gọi `HttpClient.post` trực tiếp (không qua `ApiService.post` vì cần `multipart/form-data`).

---

## 6. Components

### 6.1 BiddingDocListComponent

**Route:** `/investor/bidding-docs`  
**Mục đích:** Hiển thị danh sách tenders, cho phép chọn tender để quản lý HSMT.

**Data:** Reuse `TenderService` (inject và gọi `loadMyTenders()`). Không cần API mới.

**UI:**
```
Hồ sơ mời thầu (HSMT)
Chọn gói thầu để quản lý HSMT:

┌─────────────────────────────────────────────────────┐
│ [GT-2025-0001] Mua sắm thiết bị văn phòng           │
│ Plan: KH-2025-0001 · Status: BIDDING                │
│                                  [Quản lý HSMT →]   │
├─────────────────────────────────────────────────────┤
│ [GT-2025-0002] Xây dựng nhà kho                     │
│ Plan: KH-2025-0001 · Status: DRAFT                  │
│                                  [Quản lý HSMT →]   │
└─────────────────────────────────────────────────────┘
```

Click "Quản lý HSMT →" → `router.navigate(['/investor/bidding-docs', tender.id])`.

---

### 6.2 BiddingDocDetailComponent

**Route:** `/investor/bidding-docs/:tenderId`  
**Mục đích:** Toàn bộ vòng đời HSMT của 1 tender.

**Computed signals (trong component):**
```typescript
draft   = computed(() => this.biddingDocService.docs().find(d => d.status === 'DRAFT'));
active  = computed(() => this.biddingDocService.docs().find(d => d.status === 'ACTIVE'));
history = computed(() => this.biddingDocService.docs().filter(d => d.status === 'SUPERSEDED'));
```

**UI — 3 sections theo scroll:**

```
← Quay lại   [GT-2025-0001] Mua sắm thiết bị

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PHIÊN BẢN ĐANG HIỆU LỰC (ACTIVE)             [chỉ hiện khi có ACTIVE]
  v1.2 · Publish 01/06/2025
  Mô tả / Yêu cầu KT / Tiêu chí (read-only)
  Files: [file1.pdf ↓] [file2.docx ↓]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PHIÊN BẢN NHÁP (DRAFT)                       [chỉ hiện khi có DRAFT]
  Form: version* / mô tả / yêu cầu KT / tiêu chí
                                        [Lưu]  [Publish]
  Files đính kèm:
    file3.pdf (12 KB) [↓] [✕]
    [+ Tải lên file]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
                                              [chỉ hiện khi không có DRAFT]
                              [+ Tạo phiên bản mới]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LỊCH SỬ PHIÊN BẢN                            [chỉ hiện khi có SUPERSEDED]
  v1.1 · SUPERSEDED · 15/05/2025
  v1.0 · SUPERSEDED · 01/05/2025
```

**Logic hiển thị theo state:**

| Trạng thái | Hiển thị |
|---|---|
| Chưa có HSMT nào | Form tạo mới inline (không redirect) |
| Có DRAFT, chưa có ACTIVE | Section DRAFT với form + files |
| Có DRAFT + ACTIVE | Cả 2 sections |
| Chỉ có ACTIVE (không có DRAFT) | Section ACTIVE + nút "Tạo phiên bản mới" |
| Có SUPERSEDED | Section lịch sử ở cuối |

**File upload flow:**
1. Click "Tải lên file" → trigger `<input type="file" #fileInput>`
2. `(change)` event → lấy `file = event.target.files[0]`
3. Gọi `biddingDocService.uploadFile(draft.id, file)`
4. Response trả về `BiddingDoc` mới → service update signal → file xuất hiện trong list ngay
5. Reset input để có thể upload cùng file lần nữa

**Publish flow:**
- Hiện `ConfirmDialogComponent` (đã có sẵn trong shared)
- Sau confirm: gọi `publish(draft.id)` → signal update → DRAFT biến thành ACTIVE, ACTIVE cũ thành SUPERSEDED

---

## 7. Error Handling

- Dùng global `error.interceptor.ts` — không cần try/catch trong service
- Loading state: `loading = signal(false)` trong component, set true khi call API, false khi complete/error
- Upload đang chạy: disable nút "Tải lên" để tránh double-submit

---

## 8. Out of Scope

- Public view cho Contractor (sẽ làm ở sprint BidSubmission)
- Xem chi tiết SUPERSEDED versions (chỉ hiện metadata, không expand)
- Pagination cho lịch sử versions
