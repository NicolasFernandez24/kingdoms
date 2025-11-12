import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = `${environment.apiUrl}`;
  private isAuthenticated = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient) {
    // Check if user is authenticated on app load
    this.checkAuthStatus();
  }

  // Obtener todas las configuraciones de juego
  getAllGameSettings(): Observable<any> {
    return this.http.get(`${this.apiUrl}/game-settings`);
  }

  // Obtener una configuración de juego por nombre
  getGameSettingByName(settingName: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/game-settings/${settingName}`);
  }

  // Crear una nueva configuración de juego
  createGameSetting(setting: { setting_name: string, setting_value: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/game-settings`, setting);
  }

  // Actualizar una configuración de juego existente
  updateGameSetting(settingName: string, settingValue: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/game-settings/${settingName}`, { setting_value: settingValue });
  }

  // Eliminar una configuración de juego por nombre
  deleteGameSetting(settingName: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/game-settings/${settingName}`);
  }

  // Login del administrador
  adminLogin(email: string, password: string): Observable<any> {
    
    return this.http.post(`${this.apiUrl}/admin/login`, { email, password });
  }

  // Método para chequear el estado de autenticación
  checkAuthStatus() {
    const token = localStorage.getItem('adminToken');
    this.isAuthenticated.next(!!token);
  }

  // Método para guardar el estado de autenticación
  setAuthStatus(isAuthenticated: boolean) {
    this.isAuthenticated.next(isAuthenticated);
    if (isAuthenticated) {
      localStorage.setItem('adminToken', 'some-token'); // Aquí deberías guardar un token real
    } else {
      localStorage.removeItem('adminToken');
    }
  }

  // Verificar si el admin está autenticado
  isAdmin(): boolean {
    return this.isAuthenticated.value;
  }
  logout() {
    this.setAuthStatus(false);
    localStorage.removeItem('adminToken');
    // Redirigir al login si es necesario
    window.location.href = '/admin';
  }

}
