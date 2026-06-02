import { Component, input } from '@angular/core';
import { NgClass } from '@angular/common';

const COLOR_MAP: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-700',
  IN_PROGRESS: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700',
  CANCELLED: 'bg-red-100 text-red-700',
  NEW: 'bg-gray-100 text-gray-700',
  INIT_MT: 'bg-yellow-100 text-yellow-700',
  PUB_MT: 'bg-blue-100 text-blue-700',
  OPEN_BID: 'bg-indigo-100 text-indigo-700',
  PUB_KQLCNT: 'bg-green-100 text-green-700',
  CANCEL_BID: 'bg-red-100 text-red-700',
  ACTIVE: 'bg-green-100 text-green-700',
  INACTIVE: 'bg-gray-100 text-gray-700',
  INVESTOR: 'bg-blue-100 text-blue-700',
  CONTRACTOR: 'bg-orange-100 text-orange-700',
  ADMIN: 'bg-purple-100 text-purple-700',
};

const LABEL_MAP: Record<string, string> = {
  DRAFT: 'Bản nháp',
  IN_PROGRESS: 'Đang thực hiện',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
  NEW: 'Mới',
  INIT_MT: 'Lập HSMT',
  PUB_MT: 'Phát hành HSMT',
  OPEN_BID: 'Mở thầu',
  PUB_KQLCNT: 'Công bố KQ',
  CANCEL_BID: 'Hủy thầu',
  ACTIVE: 'Hoạt động',
  INACTIVE: 'Ngừng HĐ',
  INVESTOR: 'Chủ đầu tư',
  CONTRACTOR: 'Nhà thầu',
  ADMIN: 'Quản trị viên',
};

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [NgClass],
  template: `
    <span [ngClass]="colorClass()" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
      {{ label() }}
    </span>
  `,
})
export class StatusBadgeComponent {
  status = input.required<string>();

  colorClass() { return COLOR_MAP[this.status()] ?? 'bg-gray-100 text-gray-700'; }
  label() { return LABEL_MAP[this.status()] ?? this.status(); }
}
