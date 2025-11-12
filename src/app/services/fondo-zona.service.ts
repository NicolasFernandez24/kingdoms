import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class FondoZonaService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todas las zonas
  getAllZonas(): Observable<any> {
    return this.http.get(`${this.apiUrl}/fondo_zona`);
  }

  // Obtener una zona por nombre
  getZonaByName(name: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/fondo_zona/get/${name}`);
  }

  // Crear una nueva zona
  createZona(zona: { name: string, imagen: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/fondo_zona`, zona);
  }

  // Actualizar una zona existente
  updateZona(name: string, zona: { imagen: string }): Observable<any> {
    return this.http.put(`${this.apiUrl}/fondo_zona/update/${name}`, zona);
  }

  // Eliminar una zona por nombre
  deleteZona(name: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/fondo_zona/delete/${name}`);
  }
}
