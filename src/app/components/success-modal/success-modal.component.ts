import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-success-modal',
  templateUrl: './success-modal.component.html',
  styleUrls: ['./success-modal.component.css']
})
export class SuccessModalComponent {
  @Input() visible: boolean = false;
  @Input() message: string = '';

  closeModal() {
    this.visible = false;
  }
}
