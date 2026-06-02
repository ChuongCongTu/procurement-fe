import { Injectable, signal, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { ApiService } from '../../../core/services/api.service';
import { User, CreateUserRequest, UpdateUserRequest, UserRole, UserStatus } from '../../../core/models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private api = inject(ApiService);

  users = signal<User[]>([]);

  loadUsers(role?: UserRole, status?: UserStatus): Observable<User[]> {
    const params: Record<string, string> = {};
    if (role) params['role'] = role;
    if (status) params['status'] = status;
    return this.api.get<User[]>('/api/admin/users', params).pipe(
      tap(users => this.users.set(users))
    );
  }

  getUserById(id: string): Observable<User> {
    return this.api.get<User>(`/api/admin/users/${id}`);
  }

  createUser(dto: CreateUserRequest): Observable<User> {
    return this.api.post<User>('/api/admin/users', dto).pipe(
      tap(u => this.users.update(list => [u, ...list]))
    );
  }

  updateUser(id: string, dto: UpdateUserRequest): Observable<User> {
    return this.api.put<User>(`/api/admin/users/${id}`, dto).pipe(
      tap(updated => this.users.update(list => list.map(u => u.id === id ? updated : u)))
    );
  }

  changeStatus(id: string, status: UserStatus): Observable<void> {
    return this.api.patch<void>(`/api/admin/users/${id}/status`, undefined, { status }).pipe(
      tap(() => this.users.update(list => list.map(u => u.id === id ? { ...u, status } : u)))
    );
  }
}
