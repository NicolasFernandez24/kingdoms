import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Tournament } from '../../services/tournament.service';

@Component({
  selector: 'app-edit-tournament',
  templateUrl: './edit-tournament.component.html',
  styleUrls: ['./edit-tournament.component.css']
})
export class EditTournamentComponent {
  @Input() tournament: Tournament | null = null;
  @Output() tournamentUpdated = new EventEmitter<Tournament>();
  @Output() closeForm = new EventEmitter<void>();

  saveChanges(): void {
    if (this.tournament) {
      this.tournamentUpdated.emit(this.tournament);
    }
  }

  close(): void {
    this.closeForm.emit();
  }
}
