import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (visible()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div class="bg-white rounded-lg shadow-xl p-6 w-full max-w-sm">
          <h3 class="text-lg font-semibold text-gray-900">{{ title() }}</h3>
          <p class="mt-2 text-sm text-gray-600">{{ message() }}</p>
          <div class="mt-4 flex justify-end gap-3">
            <button (click)="cancel.emit()" class="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200">
              Hủy
            </button>
            <button (click)="confirmed.emit()" class="px-4 py-2 text-sm text-white bg-red-600 rounded-md hover:bg-red-700">
              Xác nhận
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmDialogComponent {
  visible = input.required<boolean>();
  title = input<string>('Xác nhận');
  message = input<string>('Bạn có chắc muốn thực hiện thao tác này?');
  confirmed = output<void>();
  cancel = output<void>();
}
