import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class AllianceJoinRequestService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todas las solicitudes de unión
  getAllRequests(): Observable<any> {
    return this.http.get(`${this.apiUrl}/alliance_join_request`);
  }

  // Obtener solicitudes de unión por ID de usuario

getRequestsByUserId(userId: number): Observable<any> {
  return this.http.get(`${this.apiUrl}/alliance_join_request/user/${userId}`);
}


  // Obtener solicitudes de unión por ID de alianza
  getRequestsByAllianceId(allianceId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/alliance_join_request/alliance/${allianceId}`);
  }

  // Obtener una solicitud de unión por ID
  getRequestById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/alliance_join_request/${id}`);
  }

  // Crear una nueva solicitud de unión
  createRequest(request: { user_id: number, alliance_id: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/alliance_join_request`, request);
  }

  // Actualizar una solicitud de unión existente
  updateRequest(id: number, request: { user_id: number, alliance_id: number, status: string }): Observable<any> {
    return this.http.put(`${this.apiUrl}/alliance_join_request/${id}`, request);
  }

  // Eliminar una solicitud de unión por ID
  deleteRequest(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/alliance_join_request/${id}`);
  }
  deleteRequestsByUserId(userId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/alliance_join_request/user/${userId}`);
  }
}
