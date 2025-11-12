import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class GameSettingsService {
  private baseUrl = `${environment.apiUrl}/game-settings`;

  constructor(private http: HttpClient) {}

  // Obtener todas las configuraciones
  getAllSettings(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}`);
  }

  // Obtener una configuración por ID
  getSettingById(settingId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${settingId}`);
  }

  // Agregar una nueva configuración
  addSetting(setting: { setting_name: string, setting_value: string }): Observable<any> {
    return this.http.post<any>(this.baseUrl, setting);
  }

  // Actualizar una configuración existente por ID
  updateSetting(settingId: number, setting: { setting_name: string, setting_value: string }): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${settingId}`, setting);
  }

  // Eliminar una configuración por ID
  deleteSetting(settingId: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${settingId}`);
  }
  getSettingByName(name: string): Observable<any> {
    
    return this.http.post<any>(`${this.baseUrl}/name`, { name }).pipe(
      map(response => response.setting_value)
    );
  }
  
}
