import { Component, OnInit } from '@angular/core';
import { TournamentService, Tournament, Participant } from '../../services/tournament.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-tournament-admin',
  templateUrl: './tournament-admin.component.html',
  styleUrls: ['./tournament-admin.component.css']
})
export class TournamentAdminComponent implements OnInit {
  tournaments: Tournament[] = [];
  participants: Participant[] = [];
  selectedTournament: Tournament | null = null;
  isCreateTournamentModalOpen: boolean = false;
  newTournament: Tournament = {
    id: 0,
    name: '',
    status: 'closed',
    participants_limit: 0,
    current_participants: 0,
    price: 0, // Agrega el precio aquí
    reward: 0  // Agrega la recompensa aquí
  };
  
  constructor(private tournamentService: TournamentService,private router: Router) { }

  ngOnInit(): void {
    this.loadTournaments();
  }

  // Cargar todos los torneos
  loadTournaments(): void {
    this.tournamentService.getAllTournaments().subscribe(
      (data: Tournament[]) => {
        this.tournaments = data;
      },
      error => {
        console.error('Error loading tournaments', error);
      }
    );
  }
  createTournament(): void {
    if (!this.newTournament.name || this.newTournament.participants_limit <= 0) {
      alert('Por favor, ingrese un nombre válido y un límite de participantes.');
      return;
    }

    this.tournamentService.createTournament(this.newTournament).subscribe(
      () => {
        this.loadTournaments(); // Recargar los torneos después de crearlo
        this.resetNewTournament(); // Limpiar el formulario
        alert('Torneo creado con éxito');
      },
      error => {
        console.error('Error creating tournament', error);
      }
    );
  }
  openCreateTournamentModal(): void {
    this.isCreateTournamentModalOpen = true;
  }
  
  closeCreateTournamentModal(): void {
    this.isCreateTournamentModalOpen = false;
  }
  // Restablecer los valores del formulario de creación
  resetNewTournament(): void {
    this.newTournament = {
      id: 0,
      name: '',
      status: 'closed',
      participants_limit: 0,
      current_participants: 0,
      price: 0, // Agrega el precio aquí
      reward: 0  // Agrega la recompensa aquí
    };
  }
  // Habilitar un torneo (cambiar estado a 'open')
  enableTournament(tournamentId: number): void {
    this.updateTournamentStatus(tournamentId, 'open');
  }

  // Iniciar un torneo (cambiar estado a 'in_progress')
  startTournament(tournamentId: number): void {
    this.updateTournamentStatus(tournamentId, 'in_progress');
    this.router.navigate(['/tournament-battle', tournamentId]); // Navigate to the battle component
  }
  // Finalizar un torneo (cambiar estado a 'finished')
  finishTournament(tournamentId: number): void {
    this.updateTournamentStatus(tournamentId, 'finished');
  }

  // Actualizar el estado de un torneo
  updateTournamentStatus(tournamentId: number, status: string): void {
    const tournament = this.tournaments.find(t => t.id === tournamentId);
    if (tournament) {
      const updatedTournament = { ...tournament, status };
      this.tournamentService.updateTournament(tournamentId, updatedTournament).subscribe(
        () => this.loadTournaments(),
        error => console.error('Error updating tournament status', error)
      );
    }
  }

  // Eliminar un torneo
  deleteTournament(tournamentId: number): void {
    if (confirm('Are you sure you want to delete this tournament?')) {
      this.tournamentService.deleteTournament(tournamentId).subscribe(
        () => this.loadTournaments(),
        error => console.error('Error deleting tournament', error)
      );
    }
  }

  // Cargar participantes de un torneo
  loadParticipants(tournamentId: number): void {
    this.tournamentService.getParticipantsByTournamentId(tournamentId).subscribe(
      (data: Participant[]) => {
        this.participants = data;
        this.selectedTournament = this.tournaments.find(t => t.id === tournamentId) || null;
      },
      error => console.error('Error loading participants', error)
    );
  }

  // Añadir un participante a un torneo
// Añadir un participante a un torneo
addParticipant(tournamentId: number, userId: number): void {
  const participant = { tournament_id: tournamentId, user_id: userId };
  
  this.tournamentService.addParticipant(participant).subscribe(
    () => {
      this.loadParticipants(tournamentId); // Recargar participantes después de añadir
      alert('Participante añadido correctamente');
    },
    error => {
      if (error.status === 404) {
        alert('Error: Torneo no encontrado');
      } else if (error.status === 400) {
        const errorMessage = error.error.message;
        if (errorMessage === 'El torneo ha alcanzado su límite de participantes') {
          alert('Error: El torneo ha alcanzado su límite de participantes');
        } else if (errorMessage === 'El usuario ya está registrado en este torneo') {
          alert('Error: El usuario ya está registrado en este torneo');
        } else {
          alert('Error al añadir el participante');
        }
      } else {
        alert('Error desconocido al añadir el participante');
      }
    }
  );
}


  // Eliminar un participante de un torneo
  removeParticipant(participantId: number): void {
    this.tournamentService.removeParticipant(participantId).subscribe(
      () => {
        if (this.selectedTournament) {
          this.loadParticipants(this.selectedTournament.id!);
        }
      },
      error => console.error('Error removing participant', error)
    );
  }

  // Editar un torneo (abrir un formulario modal o similar)
  editTournament(tournament: Tournament): void {
    this.selectedTournament = { ...tournament }; // Clonar para evitar cambios directos
  }
  
  // Guardar los cambios del torneo editado
  onTournamentUpdated(updatedTournament: Tournament): void {
    if (updatedTournament.id) {
      this.tournamentService.updateTournament(updatedTournament.id, updatedTournament).subscribe(
        () => {
          this.loadTournaments(); // Recargar los torneos para reflejar los cambios
          this.closeEditForm();   // Cerrar el formulario
          alert('Tournament updated successfully');
        },
        error => console.error('Error updating tournament', error)
      );
    }
  }
  
  // Cerrar el formulario de edición
  closeEditForm(): void {
    this.selectedTournament = null;
  }

  // Cambiar el límite de participantes de un torneo
  updateParticipantLimit(tournamentId: number, newLimit: number): void {
    const tournament = this.tournaments.find(t => t.id === tournamentId);
    if (tournament) {
      const updatedTournament = { ...tournament, participants_limit: newLimit };
      this.tournamentService.updateTournament(tournamentId, updatedTournament).subscribe(
        () => this.loadTournaments(),
        error => console.error('Error updating participant limit', error)
      );
    }
  }
}
