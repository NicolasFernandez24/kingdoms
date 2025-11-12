import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class WithdrawalRequestService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todas las solicitudes de retiro
  getAllWithdrawalRequests(): Observable<any> {
    return this.http.get(`${this.apiUrl}/withdrawal-requests`);
  }

  // Obtener una solicitud de retiro por ID
  getWithdrawalRequestById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/withdrawal-requests/${id}`);
  }

  // Obtener solicitudes de retiro por user_id
  getWithdrawalRequestsByUserId(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/withdrawal-requests/user/${userId}`);
  }

  // Crear una nueva solicitud de retiro
  createWithdrawalRequest(request: { user_id: number, requested_amount: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/withdrawal-requests`, request, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Actualizar una solicitud de retiro existente (por ejemplo, aprobar o rechazar)
  updateWithdrawalRequest(id: number, updateData: { status: string, response_message?: string }): Observable<any> {
    return this.http.put(`${this.apiUrl}/withdrawal-requests/${id}`, updateData, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Eliminar una solicitud de retiro por ID
  deleteWithdrawalRequest(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/withdrawal-requests/${id}`);
  }
}
