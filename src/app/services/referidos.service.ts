import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class ReferidosService {
  private apiUrl = `${environment.apiUrl}`;  // Ajusta esta URL según sea necesario

  constructor(private http: HttpClient) {}

  // Obtener todos los referidos
  getAllReferidos(): Observable<any> {
    return this.http.get(`${this.apiUrl}/referidos`);
  }

  // Obtener un referido por ID
  getReferidoById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/referidos/${id}`);
  }

  // Crear un nuevo referido
  createReferido(referido: { referido_id: number, referidor_id: number, grado: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/referidos`, referido, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }

  // Actualizar grado de un referido
  updateReferido(id: number, grado: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/referidos/grado/${id}`, { grado }, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }

  // Eliminar un referido
  deleteReferido(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/referidos/${id}`);
  }

  // Obtener todas las recompensas de referidos
  getAllRecompensas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/recompensa_referidos`);
  }

  // Obtener una recompensa por ID
  getRecompensaById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/recompensa_referidos/${id}`);
  }
 // Obtener todos los referidos de un referidor y los datos de cada referido
 getReferidosDetalleByReferidor(referidorId: number): Observable<any> {
  return this.http.get(`${this.apiUrl}/referidos/detalle/referidor/${referidorId}`);
}

// Reclamar una recompensa para un usuario específico
reclamarRecompensa(userId: number, recompensaId: number): Observable<any> {
  return this.http.post(`${this.apiUrl}/reclamar-recompensa`, { user_id: userId, recompensa_id: recompensaId }, {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' })
  });
}

// Obtener recompensas disponibles para un usuario y el conteo de referidos
getRecompensasDisponiblesYReferidos(userId: number): Observable<any> {
  return this.http.get(`${this.apiUrl}/recompensa_referidos/disponibles/user/${userId}`);
}
  // Crear una nueva recompensa
  createRecompensa(recompensa: { cantidad: number, recompensa: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/recompensa_referidos`, recompensa, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }

  // Actualizar una recompensa
  updateRecompensa(id: number, recompensa: { cantidad: number, recompensa: string }): Observable<any> {
    return this.http.put(`${this.apiUrl}/recompensa_referidos/${id}`, recompensa, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }

  // Eliminar una recompensa
  deleteRecompensa(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/recompensa_referidos/${id}`);
  }

  // Obtener recompensas de un usuario específico
  getRecompensasByUserId(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/recompensa_referidos_user/user/${userId}`);
  }

  // Obtener recompensa de usuario por ID de recompensa
  getUserRecompensaById(recompensaId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/recompensa_referidos_user/recompensa/${recompensaId}`);
  }

  // Crear un nuevo registro de recompensa para un usuario
  createUserRecompensa(recompensaUser: { user_id: number, recompensa_id: number, reclamo: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/recompensa_referidos_user`, recompensaUser, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }

  // Actualizar el reclamo de una recompensa de usuario
  updateUserRecompensa(id: number, reclamo: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/recompensa_referidos_user/${id}`, { reclamo }, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }
  getAllRecompensasReferidosUser(): Observable<any> {
    return this.http.get(`${this.apiUrl}/recompensa_referidos_user`, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }
  // Eliminar un registro de recompensa para un usuario
  deleteUserRecompensa(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/recompensa_referidos_user/${id}`);
  }
}
