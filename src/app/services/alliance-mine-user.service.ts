import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class AllianceMineUserService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener los registros de alliance_mine_user por alliance_id
  getAllianceMineUsersByAllianceId(allianceId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/alliance_mine_user/alliance/${allianceId}`);
  }

  // Obtener los registros de alliance_mine_user por user_id
  getAllianceMineUsersByUserId(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/alliance_mine_user/user/${userId}`);
  }

  updatePaymentStatus(userId: number, mineId: number,allianceMineOwnersId: number, pago: boolean) {
    console.log(userId, mineId, allianceMineOwnersId)
    const url = `https://kingdoms.bylotuz.org/kingdomsApi/alliance_mine_user/${userId}`;
    const body = { pago, mine_id: mineId,alliance_mine_owners_id:allianceMineOwnersId };
    return this.http.put<{ message: string }>(url, body);
  }
  
}
