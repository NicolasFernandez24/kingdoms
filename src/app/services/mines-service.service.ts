import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class MinesService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todas las minas
  getAllMines(): Observable<any> {
    return this.http.get(`${this.apiUrl}/mines`);
  }
  checkLandRecompra(userId: number, landId: number): Observable<any> {
    const body = { user_id: userId, land_id: landId };
    return this.http.post(`${this.apiUrl}/mines/check_recompra`, body);
  }

  // Obtener una mina por ID
  getMineById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/mines/${id}`);
  }

  // Crear una nueva mina
  createMine(mine: { land_id: number, resource_id: number, production_rate: number, production_interval: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/mines`, mine);
  }

  // Actualizar una mina existente
  updateMine(id: number, mine: { land_id: number, resource_id: number, production_rate: number, production_interval: number }): Observable<any> {
    return this.http.put(`${this.apiUrl}/mines/${id}`, mine);
  }

  // Eliminar una mina por ID
  deleteMine(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/mines/${id}`);
  }
   // Reclamar recurso de la mina
   claimMineResource(userId: number, landId: number): Observable<any> {
    const requestBody = { user_id: userId, land_id: landId };
    return this.http.post(`${this.apiUrl}/mines/claim`, requestBody);
  }
  checkUserHasPendingResource(userId: number, landId: number): Observable<any> {
 
    const body = { userId, landId };
    return this.http.post(`${this.apiUrl}/mines/check_pending_resource`, body);
}
}
