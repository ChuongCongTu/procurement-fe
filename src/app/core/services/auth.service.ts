import { Injectable, signal, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { CurrentUser, LoginRequest, LoginResponse } from '../models/auth.model';

const STORAGE_KEY = 'procurement_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private router = inject(Router);

  private _currentUser = signal<CurrentUser | null>(this.loadFromStorage());
  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this._currentUser() !== null);
  readonly role = computed(() => this._currentUser()?.role ?? null);

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.api.post<LoginResponse>('/api/auth/login', request).pipe(
      tap(response => {
        const user: CurrentUser = {
          token: response.token,
          userId: response.userId,
          email: response.email,
          role: response.role,
        };
        this._currentUser.set(user);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        if (user.role === 'INVESTOR') {
          this.router.navigate(['/investor/plans']);
        } else if (user.role === 'ADMIN') {
          this.router.navigate(['/admin/users']);
        }
      })
    );
  }

  logout(): void {
    this._currentUser.set(null);
    localStorage.removeItem(STORAGE_KEY);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return this._currentUser()?.token ?? null;
  }

  private loadFromStorage(): CurrentUser | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
