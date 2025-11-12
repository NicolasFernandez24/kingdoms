import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class AllianceService {
  private apiUrl = `${environment.apiUrl}`; // Asegúrate de ajustar la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todas las alianzas
  getAlliances(): Observable<any> {
    return this.http.get(`${this.apiUrl}/alliances`);
  }

  // Obtener una alianza por ID
  getAllianceById(allianceId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/alliances/${allianceId}`);
  }

  // Crear una nueva alianza
  createAlliance(alliance: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/alliances`, alliance);
  }

  getAllianceByUserId(userId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/alliances/user/${userId}`);
  }

  // Método para obtener una alianza por nombre
  getAllianceByName(name: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/alliances/name/${name}`);
  }
  // Actualizar una alianza
  updateAlliance(allianceId: number, updatedAlliance: any): Observable<any> {
    console.log(updatedAlliance)
    const url = `https://kingdoms.bylotuz.org/kingdomsApi/alliances/${allianceId}`;
    return this.http.put(url, updatedAlliance);
  }

  // Eliminar una alianza
  deleteAlliance(allianceId: number): Observable<any> {
    console.log(allianceId)
    return this.http.delete(`${this.apiUrl}/alliances/${allianceId}`);
  }
  getAllianceMembers(allianceId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/alliances/${allianceId}/members`);
  }

  // Obtener un miembro específico de una alianza
  getAllianceMemberById(allianceId: number, memberId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/alliances/${allianceId}/members/${memberId}`);
  }

// Agregar un nuevo miembro a una alianza
addAllianceMember(allianceId: number, member: { user_id: number, role?: string }): Observable<any> {
  console.log(member)
  return this.http.post(`${this.apiUrl}/alliances/${allianceId}/members`, member);
}

  // Actualizar el rol de un miembro en una alianza
  updateAllianceMember(allianceId: number, memberId: number, member: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/alliances/${allianceId}/members/${memberId}`, member);
  }

  // Eliminar un miembro de una alianza
  deleteAllianceMember(allianceId: number, memberId: number): Observable<any> {
    console.log(allianceId,memberId)
    return this.http.delete(`${this.apiUrl}/alliances/${allianceId}/members/${memberId}`);
  }
  // Método para donar recursos a una alianza
  donateToAlliance(allianceId: number, userId: number, amount: number, currencyType: string): Observable<any> {
    const donationData = {
      user_id: userId,
      amount: amount,
      currency_type: currencyType // Nuevo campo
    };
    return this.http.post(`${this.apiUrl}/alliances/${allianceId}/donate`, donationData);
  }
  
 // Obtener todas las donaciones con el nombre del usuario y el nombre de la alianza
 getAllDonations(): Observable<any> {
  return this.http.get(`${this.apiUrl}/donations`);
}
}