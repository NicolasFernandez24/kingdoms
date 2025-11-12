import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class SoldadosService {
  private baseUrl = `${environment.apiUrl}/soldados`;

  constructor(private http: HttpClient) {}

  // Obtener todos los soldados
  getAllSoldados(): Observable<any[]> {
    return this.http.get<any[]>(this.baseUrl);
  }

  // Obtener un soldado por ID
  getSoldadoById(soldadoId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${soldadoId}`);
  }

  // Agregar un nuevo soldado
  addSoldado(soldado: { tipo: string, vida: number, fuerza: number, precio: number }): Observable<any> {
    return this.http.post<any>(this.baseUrl, soldado);
  }

  // Actualizar un soldado existente por ID
  updateSoldado(soldadoId: number, soldado: {id:number, tipo: string, fuerza: number, vida: number, precio: number }): Observable<any> {
    console.log(soldadoId)
    return this.http.put<any>(`${this.baseUrl}/${soldadoId}`, soldado);
  }

// Eliminar un soldado por ID
// Eliminar un soldado pasando el ID en el cuerpo (no es común en RESTful APIs)
deleteSoldado(soldadoId: number): Observable<any> {
  return this.http.delete<any>(`${this.baseUrl}`, {
    body: { id: soldadoId }
  });
}


}
