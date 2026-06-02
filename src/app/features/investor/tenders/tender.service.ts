import { Injectable, signal, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { Tender, CreateTenderRequest, UpdateTenderRequest, TenderStatus } from '../../../core/models/tender.model';

@Injectable({ providedIn: 'root' })
export class TenderService {
  private api = inject(ApiService);

  tenders = signal<Tender[]>([]);

  loadMyTenders(planId: string): Observable<Tender[]> {
    return this.api.get<Tender[]>('/api/investor/tenders', { planId }).pipe(
      tap(tenders => this.tenders.set(tenders))
    );
  }

  getTenderById(id: string): Observable<Tender> {
    return this.api.get<Tender>(`/api/investor/tenders/${id}`);
  }

  createTender(dto: CreateTenderRequest): Observable<Tender> {
    return this.api.post<Tender>('/api/investor/tenders', dto).pipe(
      tap(t => this.tenders.update(list => [t, ...list]))
    );
  }

  updateTender(id: string, dto: UpdateTenderRequest): Observable<Tender> {
    return this.api.put<Tender>(`/api/investor/tenders/${id}`, dto).pipe(
      tap(updated => this.tenders.update(list => list.map(t => t.id === id ? updated : t)))
    );
  }

  deleteTender(id: string): Observable<void> {
    return this.api.delete(`/api/investor/tenders/${id}`).pipe(
      tap(() => this.tenders.update(list => list.filter(t => t.id !== id)))
    );
  }

  changeStatus(id: string, status: TenderStatus): Observable<Tender> {
    return this.api.patch<Tender>(`/api/investor/tenders/${id}/status`, { status }).pipe(
      tap(updated => this.tenders.update(list => list.map(t => t.id === id ? updated : t)))
    );
  }
}
