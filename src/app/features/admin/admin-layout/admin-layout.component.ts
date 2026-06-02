import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen flex bg-gray-50">
      <aside class="w-60 bg-white border-r border-gray-200 flex flex-col">
        <div class="px-6 py-5 border-b border-gray-200">
          <span class="text-base font-bold text-purple-700">Quản trị viên</span>
          <p class="text-xs text-gray-500 mt-0.5 truncate">{{ auth.currentUser()?.email }}</p>
        </div>
        <nav class="flex-1 px-3 py-4 space-y-1">
          <a routerLink="/admin/users" routerLinkActive="bg-purple-50 text-purple-700"
             class="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-100">
            Quản lý tài khoản
          </a>
        </nav>
        <div class="px-3 py-4 border-t border-gray-200">
          <button (click)="auth.logout()"
            class="w-full text-left px-3 py-2 text-sm text-gray-600 hover:text-red-600 rounded-md hover:bg-gray-100">
            Đăng xuất
          </button>
        </div>
      </aside>
      <main class="flex-1 p-8 overflow-auto">
        <router-outlet />
      </main>
    </div>
  `,
})
export class AdminLayoutComponent {
  auth = inject(AuthService);
}
