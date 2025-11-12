import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class PageButtonService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todos los botones
  getAllButtons(): Observable<any> {
    return this.http.get(`${this.apiUrl}/page_button`);
  }

  // Obtener un botón por ID
  getButtonById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/page_button/${id}`);
  }

  // Obtener un botón por nombre
  getButtonByName(buttonName: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/page_button/name/${buttonName}`);
  }

  // Crear un nuevo botón
  createButton(button: { button_name: string, is_enabled: boolean }): Observable<any> {
    return this.http.post(`${this.apiUrl}/page_button`, button);
  }

  // Actualizar un botón existente
  updateButton(id: number, button: { button_name: string, is_enabled: boolean }): Observable<any> {
    return this.http.put(`${this.apiUrl}/page_button/${id}`, button);
  }

  // Eliminar un botón por ID
  deleteButton(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/page_button/${id}`);
  }
}
