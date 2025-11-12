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
export class TechnologiesService {
  private baseUrl = `${environment.apiUrl}/technologies`;

  constructor(private http: HttpClient) {}

  buyTechnology(allianceId: number, technologyId: number,data?: { isAdmin: boolean }): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/buy/${allianceId}/${technologyId}`, data, httpOptions);
  }
 
  // Obtener todas las tecnologías
  getAllTechnologies(): Observable<any> {
    return this.http.get<any>(this.baseUrl);
  }

  // Obtener una tecnología por ID
  getTechnologyById(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }

  // Crear una nueva tecnología
  createTechnology(technology: any): Observable<any> {
    return this.http.post<any>(this.baseUrl, technology);
  }
  getTechnologiesByAlliance(allianceId: number): Observable<any[]> {
    const url = `${this.baseUrl}/alliance/${allianceId}`;
    return this.http.get<any[]>(url);
  }
  // Actualizar una tecnología existente
  updateTechnology(id: number, technology: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}`, technology);
  }
    // Método para actualizar una tecnología
    upgradeTechnology(allianceId: number, technologyId: number, currentLevel: number): Observable<any> {
      return this.http.put<any>(`${this.baseUrl}/upgrade/${allianceId}/${technologyId}/${currentLevel}`, {});
    }

  // Eliminar una tecnología por ID
  deleteTechnology(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/${id}`);
  }

  // Obtener los niveles de una tecnología específica
  getTechnologyLevels(id: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}/levels`);
  }

  // Obtener un nivel de tecnología por ID y nivel de tecnología
  getTechnologyLevel(id: number, levelId: number): Observable<any> {
    console.log(id,levelId)
    return this.http.get<any>(`${this.baseUrl}/${id}/levels/${levelId}`);
  }

  // Crear un nuevo nivel de tecnología
  createTechnologyLevel(id: number, level: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/${id}/levels`, level);
  }

  // Actualizar un nivel de tecnología existente
  updateTechnologyLevel(id: number, levelId: number, level: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/${id}/levels/${levelId}`, level);
  }

  // Eliminar un nivel de tecnología por ID
  deleteTechnologyLevel( levelId: number): Observable<any> {
    console.log(levelId)
    return this.http.delete<any>(`${this.baseUrl}/levels/${levelId}`);
  }

  // Obtener tecnologías de una alianza específica
  getAllianceTechnologies(allianceId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/alliance/${allianceId}`);
  }
  getAllAllianceTechnologies(): Observable<any> {
    const url = 'https://kingdoms.bylotuz.org/kingdomsApi/alliance_technologies';
    return this.http.get<any>(url);
  }

  // Obtener todas las mejoras de tecnologías de alianzas con nombres de alianza y tecnología
  getAllAllianceTechnologyUpgrades(): Observable<any> {
    const url = 'https://kingdoms.bylotuz.org/kingdomsApi/alliance_technology_upgrades';
    return this.http.get<any>(url);
  }
}
