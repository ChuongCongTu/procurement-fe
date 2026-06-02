import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UserService } from '../user.service';
import { CreateUserRequest, UpdateUserRequest } from '../../../../core/models/user.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="max-w-2xl">
      <div class="flex items-center gap-2 mb-6">
        <a routerLink="/admin/users" class="text-sm text-gray-500 hover:text-gray-700">← Tài khoản</a>
        <span class="text-gray-400">/</span>
        <h1 class="text-xl font-semibold text-gray-900">{{ isEdit() ? 'Sửa tài khoản' : 'Tạo tài khoản mới' }}</h1>
      </div>

      @if (errorMsg()) {
        <div class="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">{{ errorMsg() }}</div>
      }

      <form (ngSubmit)="submit()" #f="ngForm" class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Email <span class="text-red-500">*</span></label>
            <input type="email" name="email" required [disabled]="isEdit()" [(ngModel)]="createForm.email"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none disabled:bg-gray-100" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Họ và tên <span class="text-red-500">*</span></label>
            <input type="text" name="fullName" required [(ngModel)]="sharedForm.fullName"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none" />
          </div>
        </div>

        @if (!isEdit()) {
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Mật khẩu <span class="text-red-500">*</span></label>
              <input type="password" name="password" required minlength="8" [(ngModel)]="createForm.password"
                class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Vai trò <span class="text-red-500">*</span></label>
              <select name="role" required [(ngModel)]="createForm.role"
                class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none">
                <option value="">-- Chọn --</option>
                <option value="INVESTOR">Chủ đầu tư</option>
                <option value="CONTRACTOR">Nhà thầu</option>
              </select>
            </div>
          </div>
        }

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
            <input type="text" name="phone" [(ngModel)]="sharedForm.phone"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Mã số thuế</label>
            <input type="text" name="taxCode" [(ngModel)]="sharedForm.taxCode"
              class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none" />
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Tên tổ chức / công ty</label>
          <input type="text" name="organizationName" [(ngModel)]="sharedForm.organizationName"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none" />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Địa chỉ</label>
          <input type="text" name="address" [(ngModel)]="sharedForm.address"
            class="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none" />
        </div>

        <div class="flex justify-end gap-3 pt-2">
          <a routerLink="/admin/users"
             class="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">Hủy</a>
          <button type="submit" [disabled]="loading() || f.invalid"
            class="px-4 py-2 text-sm text-white bg-purple-600 rounded-md hover:bg-purple-700 disabled:opacity-50">
            {{ loading() ? 'Đang lưu...' : (isEdit() ? 'Cập nhật' : 'Tạo mới') }}
          </button>
        </div>
      </form>
    </div>
  `,
})
export class UserFormComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userService = inject(UserService);

  isEdit = signal(false);
  loading = signal(false);
  errorMsg = signal('');
  userId = signal<string | null>(null);

  createForm: Partial<CreateUserRequest> = { email: '', password: '', role: undefined };
  sharedForm: UpdateUserRequest = { fullName: '', phone: '', taxCode: '', address: '', organizationName: '', companyName: '', representativeName: '' };

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.userId.set(id);
      this.userService.getUserById(id).subscribe(user => {
        this.createForm.email = user.email;
        this.sharedForm = {
          fullName: user.fullName, phone: user.phone, taxCode: user.taxCode,
          address: user.address, organizationName: user.organizationName,
          companyName: user.companyName, representativeName: user.representativeName,
        };
      });
    }
  }

  submit(): void {
    this.loading.set(true);
    this.errorMsg.set('');

    const op = this.isEdit()
      ? this.userService.updateUser(this.userId()!, this.sharedForm)
      : this.userService.createUser({ ...this.createForm, ...this.sharedForm } as CreateUserRequest);

    op.subscribe({
      next: () => this.router.navigate(['/admin/users']),
      error: (err) => {
        this.errorMsg.set(err?.error?.message ?? 'Có lỗi xảy ra');
        this.loading.set(false);
      },
    });
  }
}
