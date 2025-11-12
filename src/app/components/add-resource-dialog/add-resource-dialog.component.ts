import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'add-resource-dialog',
  templateUrl: './add-resource-dialog.component.html',
  styleUrls: ['./add-resource-dialog.component.css']
})
export class AddResourceDialogComponent {
  @Input() resources: any[] = []; // Lista de todos los recursos disponibles
  @Input() user: any; // El usuario al que se le añadirá el recurso
  @Output() save = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  selectedResourceId: number | null = null;
  resourceQuantity: number = 0;

  onSave() {
    if (this.selectedResourceId && this.resourceQuantity > 0) {
      this.save.emit({
        user_id: this.user.id,
        resource_id: this.selectedResourceId,
        quantity: this.resourceQuantity
      });
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}
