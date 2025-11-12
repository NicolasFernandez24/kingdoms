import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class SoldadosAlianzaService {
  private baseUrl = `${environment.apiUrl}/soldados_alianza`;

  constructor(private http: HttpClient) {}

  // Obtener todos los soldados de una alianza
  getSoldadosAlianza(alianzaId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/alianza/${alianzaId}`);
  }

  // Obtener un registro de soldados de la alianza por ID de soldado y alianza
  getSoldadoAlianzaById(alianzaId: number, soldadoId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${soldadoId}/alianza/${alianzaId}`);
  }

  // Agregar soldados a una alianza
  addSoldadoAlianza(soldadoAlianza: { alianza_id: number, soldado_id: number, cantidad: number }): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/add`, soldadoAlianza);
  }

  // Disminuir la cantidad de soldados de una alianza
  decreaseSoldadoAlianza(soldadoAlianza: { alianza_id: number, soldado_id: number, cantidad: number }): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/remove`, { body: soldadoAlianza });
  }

  // Verificar la cantidad de un soldado específico que tiene una alianza
  checkSoldadoAlianza(alianzaId: number, soldadoId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${soldadoId}/alianza/${alianzaId}`);
  }
}
