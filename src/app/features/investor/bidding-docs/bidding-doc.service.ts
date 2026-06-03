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
  allDocs = signal<BiddingDoc[]>([]);

  getAll(): Observable<BiddingDoc[]> {
    return this.api.get<BiddingDoc[]>('/api/investor/bidding-docs').pipe(
      tap(docs => this.allDocs.set(docs))
    );
  }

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
      tap(updated => {
        if (updated.id === id) {
          // DRAFT: cập nhật trực tiếp
          this.docs.update(list => list.map(d => d.id === id ? updated : d));
        } else {
          // ACTIVE: BE tạo DRAFT mới, thêm vào list
          this.docs.update(list => [updated, ...list]);
        }
      })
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
      tap(updated => this.docs.update(list =>
        list.map(d => d.id === id ? updated : d)
            .map(d => d.status === 'ACTIVE' && d.id !== id ? { ...d, status: 'SUPERSEDED' as const } : d)
      ))
    );
  }
}
