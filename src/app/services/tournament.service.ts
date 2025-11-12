import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http'; 
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
export interface Tournament {
  id?: number;
  name: string;
  participants_limit: number;
  price: number; // Precio de inscripción (0 significa gratis)
  reward: number; // Recompensa en monedas de plata
  current_participants?: number;
  status?: string; // 'open', 'closed', 'in_progress', 'finished'
  created_at?: string;
  updated_at?: string;
}

export interface Participant {
  id?: number;
  tournament_id: number;
  user_id: number;
  joined_at?: string;
  // Datos adicionales del usuario y del torneo
  tournament_name?: string;
  participants_limit?: number;
  price?: number;
  reward?: number;
  current_participants?: number;
  status?: string;
  username?: string;
  email?: string;
  eliminated?:boolean;
  
}

@Injectable({
  providedIn: 'root'
})
export class TournamentService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) { }

  // Métodos para manejar torneos

  // Obtener todos los torneos
  getAllTournaments(): Observable<Tournament[]> {
    return this.http.get<Tournament[]>(`${this.apiUrl}/tournaments`);
  }

  // Obtener un torneo por ID
  getTournamentById(id: number): Observable<Tournament> {
    return this.http.get<Tournament>(`${this.apiUrl}/tournaments/${id}`);
  }

  // Crear un nuevo torneo
  createTournament(tournament: Tournament): Observable<any> {
    return this.http.post(`${this.apiUrl}/tournaments`, tournament, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Actualizar un torneo existente
  updateTournament(id: number, tournament: Tournament): Observable<any> {
    return this.http.put(`${this.apiUrl}/tournaments/${id}`, tournament, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Eliminar un torneo
  deleteTournament(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/tournaments/${id}`);
  }

  // Métodos para manejar participantes de torneos

  // Obtener participantes de un torneo
  getParticipantsByTournamentId(tournamentId: number): Observable<Participant[]> {
    return this.http.get<Participant[]>(`${this.apiUrl}/tournament_participants/tournament/${tournamentId}`);
  }

  // Obtener torneos en los que un usuario está participando
  getTournamentsByUserId(userId: number): Observable<Participant[]> {
    return this.http.get<Participant[]>(`${this.apiUrl}/tournament_participants/user/${userId}`);
  }

  // Añadir un participante a un torneo
  addParticipant(participant: { tournament_id: number; user_id: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/tournament_participants`, participant, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Eliminar un participante de un torneo
  removeParticipant(participantId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/tournament_participants/${participantId}`);
  }
  addWinner(winner: { user_id: number; tournament_id: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/ganador`, winner, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }
}
