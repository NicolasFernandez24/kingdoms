import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class UserSoldadosService {
  private baseUrl = `${environment.apiUrl}/user_soldados`;

  constructor(private http: HttpClient) {}

  // Obtener todos los soldados de un usuario
  getUserSoldados(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/user/${userId}`);
  }

  // Obtener un registro de user_soldados por ID de soldado y usuario
  getUserSoldadoById(userId: number, soldadoId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${soldadoId}/user/${userId}`);
  }

  // Agregar soldados a un usuario
  addUserSoldado(userSoldado: { user_id: number, soldado_id: number, cantidad: number }): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/add`, userSoldado);
  }

  // Disminuir la cantidad de soldados de un usuario
  decreaseUserSoldado(userSoldado: { user_id: number, soldado_id: number, cantidad: number }): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/remove`, { body: userSoldado });
  }

  // Verificar la cantidad de un soldado específico que tiene un usuario
  checkUserSoldado(userId: number, soldadoId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${soldadoId}/user/${userId}`);
  }
}
