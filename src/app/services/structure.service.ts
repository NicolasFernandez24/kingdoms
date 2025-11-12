import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class StructuresService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todas las estructuras
  getAllStructures(): Observable<any> {
    return this.http.get(`${this.apiUrl}/structures`);
  }

  // Obtener una estructura por ID
  getStructureById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/structures/${id}`);
  }

  // Crear una nueva estructura
  createStructure(structure: { land_id: number, type: string, benefit: number, upgrade_cost: number, upgrade_time: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/structures`, structure);
  }
  getStructureByLandId(landId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/structures/land/${landId}`);
  }
  // Actualizar una estructura existente
  updateStructure(id: number, structure: { land_id: number, type: string, benefit: number, upgrade_cost: number, upgrade_time: number }): Observable<any> {
    return this.http.put(`${this.apiUrl}/structures/${id}`, structure);
  }

  // Eliminar una estructura por ID
  deleteStructure(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/structures/${id}`);
  }

  // Obtener todas las mejoras de una estructura
  getStructureUpgrades(structureId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/structures/${structureId}/upgrades`);
  }

  // Obtener una mejora de estructura por ID
  getStructureUpgradeById(structureId: number, upgradeId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/structures/${structureId}/upgrades/${upgradeId}`);
  }

  // Crear una nueva mejora para una estructura
  createStructureUpgrade(structureId: number, upgrade: { level: number, benefit_increase: number, cost: number, time: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/structures/${structureId}/upgrades`, upgrade);
  }

  // Actualizar una mejora de estructura existente
  updateStructureUpgrade(structureId: number, upgradeId: number, upgrade: { level: number, benefit_increase: number, cost: number, time: number }): Observable<any> {
    return this.http.put(`${this.apiUrl}/structures/${structureId}/upgrades/${upgradeId}`, upgrade);
  }

  // Eliminar una mejora de estructura por ID
  deleteStructureUpgrade(structureId: number, upgradeId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/structures/${structureId}/upgrades/${upgradeId}`);
  }
}
