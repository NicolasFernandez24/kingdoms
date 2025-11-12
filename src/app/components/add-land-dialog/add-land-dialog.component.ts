import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'add-land-dialog',
  templateUrl: './add-land-dialog.component.html',
  styleUrls: ['./add-land-dialog.component.css']
})
export class AddLandDialogComponent {
  @Input() lands: any[] = []; // Lista de todas las tierras disponibles
  @Input() user: any; // El usuario al que se le añadirá la tierra
  @Output() save = new EventEmitter<any>();
  @Output() cancel = new EventEmitter<void>();

  selectedLandId: number | null = null;

  onSave() {
    if (this.selectedLandId) {
      this.save.emit({
        user_id: this.user.id,
        land_id: this.selectedLandId
      });
    }
  }

  onCancel() {
    this.cancel.emit();
  }
}
