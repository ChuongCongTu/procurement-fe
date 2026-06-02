import { Injectable, signal, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { Plan, CreatePlanRequest, UpdatePlanRequest, PlanStatus } from '../../../core/models/plan.model';

@Injectable({ providedIn: 'root' })
export class PlanService {
  private api = inject(ApiService);

  plans = signal<Plan[]>([]);

  loadMyPlans(): Observable<Plan[]> {
    return this.api.get<Plan[]>('/api/investor/plans').pipe(
      tap(plans => this.plans.set(plans))
    );
  }

  getPlanById(id: string): Observable<Plan> {
    return this.api.get<Plan>(`/api/investor/plans/${id}`);
  }

  createPlan(dto: CreatePlanRequest): Observable<Plan> {
    return this.api.post<Plan>('/api/investor/plans', dto).pipe(
      tap(plan => this.plans.update(list => [plan, ...list]))
    );
  }

  updatePlan(id: string, dto: UpdatePlanRequest): Observable<Plan> {
    return this.api.put<Plan>(`/api/investor/plans/${id}`, dto).pipe(
      tap(updated => this.plans.update(list => list.map(p => p.id === id ? updated : p)))
    );
  }

  changeStatus(id: string, status: PlanStatus): Observable<Plan> {
    return this.api.patch<Plan>(`/api/investor/plans/${id}/status`, { status }).pipe(
      tap(updated => this.plans.update(list => list.map(p => p.id === id ? updated : p)))
    );
  }
}
