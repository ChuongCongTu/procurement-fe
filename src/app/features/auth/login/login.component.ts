import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { LoginRequest } from '../../../core/models/auth.model';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50">
      <div class="w-full max-w-md bg-white rounded-xl shadow-md p-8">
        <h1 class="text-2xl font-bold text-gray-900 mb-6">Hệ thống đấu thầu</h1>

        @if (errorMsg()) {
          <div class="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{{ errorMsg() }}</div>
        }

        <form (ngSubmit)="submit()" #f="ngForm">
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input
              type="email" name="email" required
              [(ngModel)]="form.email"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div class="mb-6">
            <label class="block text-sm font-medium text-gray-700 mb-1">Mật khẩu</label>
            <input
              type="password" name="password" required
              [(ngModel)]="form.password"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit" [disabled]="loading() || f.invalid"
            class="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {{ loading() ? 'Đang đăng nhập...' : 'Đăng nhập' }}
          </button>
        </form>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);

  form: LoginRequest = { email: '', password: '' };
  loading = signal(false);
  errorMsg = signal('');

  submit(): void {
    this.loading.set(true);
    this.errorMsg.set('');
    this.auth.login(this.form).subscribe({
      error: (err) => {
        this.errorMsg.set(err?.error?.message ?? 'Email hoặc mật khẩu không đúng');
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }
}
