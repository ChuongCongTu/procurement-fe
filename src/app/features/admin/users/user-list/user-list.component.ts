import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../user.service';
import { User, UserRole, UserStatus } from '../../../../core/models/user.model';
import { StatusBadgeComponent } from '../../../../shared/components/status-badge/status-badge.component';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [RouterLink, DatePipe, FormsModule, StatusBadgeComponent],
  template: `
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-xl font-semibold text-gray-900">Quản lý tài khoản</h1>
      <a routerLink="/admin/users/new"
         class="px-4 py-2 bg-purple-600 text-white text-sm rounded-md hover:bg-purple-700">
        + Tạo tài khoản
      </a>
    </div>

    <div class="mb-4 flex gap-3">
      <select [(ngModel)]="filterRole" (change)="applyFilter()"
        class="rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none">
        <option value="">Tất cả vai trò</option>
        <option value="INVESTOR">Chủ đầu tư</option>
        <option value="CONTRACTOR">Nhà thầu</option>
      </select>
      <select [(ngModel)]="filterStatus" (change)="applyFilter()"
        class="rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none">
        <option value="">Tất cả trạng thái</option>
        <option value="ACTIVE">Hoạt động</option>
        <option value="INACTIVE">Ngừng HĐ</option>
      </select>
    </div>

    @if (loading()) {
      <p class="text-gray-500 text-sm">Đang tải...</p>
    } @else if (userService.users().length === 0) {
      <p class="text-gray-500 text-sm">Không có tài khoản nào.</p>
    } @else {
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table class="min-w-full divide-y divide-gray-200 text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Họ tên</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vai trò</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Trạng thái</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ngày tạo</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thao tác</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            @for (user of userService.users(); track user.id) {
              <tr class="hover:bg-gray-50">
                <td class="px-4 py-3 font-medium text-gray-900">{{ user.fullName }}</td>
                <td class="px-4 py-3 text-gray-600">{{ user.email }}</td>
                <td class="px-4 py-3"><app-status-badge [status]="user.role" /></td>
                <td class="px-4 py-3"><app-status-badge [status]="user.status" /></td>
                <td class="px-4 py-3 text-gray-500">{{ user.createdAt | date:'dd/MM/yyyy' }}</td>
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2">
                    <a [routerLink]="['/admin/users', user.id, 'edit']"
                       class="text-gray-600 hover:underline text-xs">Sửa</a>
                    @if (user.status === 'ACTIVE') {
                      <button (click)="toggleStatus(user, 'INACTIVE')"
                        class="text-xs text-orange-600 hover:underline">Vô hiệu hóa</button>
                    } @else {
                      <button (click)="toggleStatus(user, 'ACTIVE')"
                        class="text-xs text-green-600 hover:underline">Kích hoạt</button>
                    }
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class UserListComponent implements OnInit {
  userService = inject(UserService);
  loading = signal(true);
  filterRole = '';
  filterStatus = '';

  ngOnInit(): void {
    this.userService.loadUsers().subscribe({ complete: () => this.loading.set(false) });
  }

  applyFilter(): void {
    this.loading.set(true);
    this.userService.loadUsers(
      this.filterRole as UserRole || undefined,
      this.filterStatus as UserStatus || undefined,
    ).subscribe({ complete: () => this.loading.set(false) });
  }

  toggleStatus(user: User, status: UserStatus): void {
    this.userService.changeStatus(user.id, status).subscribe();
  }
}
