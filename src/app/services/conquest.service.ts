import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,of } from 'rxjs';
import { map, catchError, } from 'rxjs/operators';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class ConquestService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Métodos para manejar conquistas

  // Obtener todas las conquistas
  getAllConquests(): Observable<any> {
    return this.http.get(`${this.apiUrl}/conquest`);
  }
  
  // Obtener una conquista por ID
  getConquestById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/conquest/${id}`);
  }

  // Obtener conquistas por user_id
  getConquestsByUserId(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/conquest/user/${userId}`);
  }

  // Obtener conquistas por land_id
  getConquestsByLandId(landId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/conquest/land/${landId}`);
  }

  // Crear una nueva conquista
  createConquest(conquest: { user_id: number, land_id: number, start_time: string, end_time: string, status: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/conquest`, conquest, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Actualizar una conquista existente
  updateConquest(id: number, conquest: { user_id: number, land_id: number, start_time: string, end_time: string, status: string }): Observable<any> {
    return this.http.put(`${this.apiUrl}/conquest/${id}`, conquest, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Eliminar una conquista por ID
  deleteConquest(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/conquest/${id}`);
  }

  // Iniciar una nueva conquista
 // Actualizar el servicio para aceptar startTime y endTime
startConquest(userId: number, landId: number, startTime: string, endTime: string,paymentMethod:string): Observable<any> {
  return this.http.post(`${this.apiUrl}/start-conquest`, {
    userId,
    landId,
    startTime,
    endTime,
    paymentMethod
  }, {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  });
}

completeConquest(userId: number, landId: number): Observable<any> {
  return this.http.put(`${this.apiUrl}/conquest/complete/${userId}/${landId}`, {});
}


  getConquestStatus(userId: number, landId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/conquest/status/${userId}/${landId}`);
  }
  checkUserHasActiveConquest(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/check-active-conquest/${userId}`);
  }
  

}
