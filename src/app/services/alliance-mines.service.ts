import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class AllianceMinesService {
  private baseUrl = `${environment.apiUrl}/alliance_mines`;

  constructor(private http: HttpClient) { }

  // Obtener todas las alliance mines con sus recursos y probabilidades
  getAllMines(): Observable<any> {
    return this.http.get(`${this.baseUrl}`);
  }

  // Obtener una alliance mine específica por su ID
  getMineById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${id}`);
  }
  purchaseMine(mineId: number, allianceId: number, data?: { isAdmin: boolean }): Observable<any> {
    return this.http.post(`${this.baseUrl}/${mineId}/purchase/${allianceId}`, data, httpOptions);
  }
  
  // Crear una nueva alliance mine con recursos, probabilidades y precio
  createMine(mineData: {alliance_id: number, production_interval_minutes: number, price: number, resources: any[],mostrar:boolean}): Observable<any> {
    return this.http.post(`${this.baseUrl}/create`, mineData, httpOptions);
  }

  // Actualizar una alliance mine específica por su ID
  updateMine(id: number, mineData: {alliance_id: number, production_interval_minutes: number, price: number, resources: any[],mostrar:boolean}): Observable<any> {
    console.log(mineData,id)
    return this.http.put(`${this.baseUrl}/edit`, mineData, httpOptions);
  }

  // Eliminar una alliance mine específica por su ID
  deleteMine(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/${id}`, httpOptions);
  }
  getAllMineOwners(): Observable<any> {
    return this.http.get(`https://kingdoms.bylotuz.org/kingdomsApi/alliance_mine_owners`);
  }

  // Obtener todas las alliance mines de una alianza específica
  getMinesByAllianceId(allianceId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/alliance/${allianceId}`);
  }
  // Obtener el owner_id de una alliance mine específica usando mineId y allianceId
  getAllianceMineOwnerId(mineId: number, allianceId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${mineId}/${allianceId}/owner_id`);
  }
   // Reclamar recursos de una mina de alianza
   claimAllianceMine(userId: number, mineId:number, allianceMineId: number): Observable<any> {
    console.log(mineId)
    const body = { user_id: userId,mine_id:mineId, alliance_mine_id: allianceMineId };
    return this.http.post(`${this.baseUrl}/claim`, body, httpOptions);
  }

  // Verificar si hay recursos pendientes en una mina de alianza
  checkPendingResource(userId: number, allianceMineId: number): Observable<any> {
    console.log(userId,allianceMineId)
    const body = { user_id: userId, alliance_mine_id: allianceMineId };
    return this.http.post(`${this.baseUrl}/check_pending_resource`, body, httpOptions);
  }
}
