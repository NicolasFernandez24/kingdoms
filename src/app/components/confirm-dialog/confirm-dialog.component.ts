import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'confirm-dialog',
  template: `
 <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
  <div class="bg-gray-900 text-white rounded-lg p-6 w-80 shadow-xl">
    <h3 class="text-lg font-bold mb-4">{{ message }}</h3>
    <div class="flex justify-end space-x-4">
      <button class="bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded" (click)="onCancel()">Cancelar</button>
      <button class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded" (click)="onConfirm()">Confirmar</button>
    </div>
  </div>
</div>
  `
})
export class ConfirmDialogComponent {
  @Input() message: string = 'Are you sure?';
  @Output() confirmed = new EventEmitter<boolean>();

  onConfirm() {
    this.confirmed.emit(true);
  }

  onCancel() {
    this.confirmed.emit(false);
  }
}
