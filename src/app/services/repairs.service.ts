import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class RepairsService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todas las reparaciones
  getAllRepairs(): Observable<any> {
    return this.http.get(`${this.apiUrl}/repairs`);
  }

  // Obtener una reparación por ID
  getRepairById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/repairs/${id}`);
  }
  getRepairByShipId(shipId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/repairs/ship/${shipId}`);
  }

  // Crear una nueva reparación
  createRepair(repair: { ship_id: number, wood_used: number, repair_cost: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/repairs`, repair);
  }

  // Actualizar una reparación existente
  updateRepair(id: number, repair: { ship_id: number, wood_used: number, repair_cost: number }): Observable<any> {
    return this.http.put(`${this.apiUrl}/repairs/${id}`, repair);
  }

  // Eliminar una reparación por ID
  deleteRepair(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/repairs/${id}`);
  }
}
