import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'user-edit-dialog',
  templateUrl: './user-edit-dialog.component.html',
  styleUrls: ['./user-edit-dialog.component.css']
})
export class UserEditDialogComponent {
  @Input() user: any;
  @Output() save = new EventEmitter<any>();

  onSave() {
    this.save.emit(this.user);
  }

  onCancel() {
    this.save.emit(null);
  }
}
