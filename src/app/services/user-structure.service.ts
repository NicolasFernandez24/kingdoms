import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { NumberSymbol } from '@angular/common';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class UserStructureService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todas las estructuras de usuario
  getAllUserStructures(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_structures`);
  }

  // Obtener una estructura de usuario por ID
  getUserStructureById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_structures/${id}`);
  }

  // Obtener estructuras por user_id
  getUserStructuresByUserId(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_structures/user/${userId}`);
  }
  // Obtener estructura de usuario por land_id
  getUserStructureByLandId(landId: number, userId: number) {
    return this.http.get(`${this.apiUrl}/user_structures/land/${landId}/${userId}`);
}
  

  // Obtener estructuras por structure_id
  getUserStructuresByStructureId(structureId: number,userId:number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_structures/structure/${structureId}/${userId}`);
  }

  // Crear una nueva estructura de usuario
  createUserStructure(userStructure: { user_id: number, structure_id: number, level: number , upgrade_cost:number,upgrade_time:number,benefit:number}): Observable<any> {
    return this.http.post(`${this.apiUrl}/user_structures`, userStructure, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Actualizar una estructura de usuario existente
  updateUserStructure(id: number, userStructure: { user_id: number, structure_id: number, current_level: number,upgrade_cost:number,upgrade_time:number,benefit:number,cost:number }): Observable<any> {
    return this.http.put(`${this.apiUrl}/user_structures/${id}`, userStructure, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }
 
  // Eliminar una estructura de usuario por ID
  deleteUserStructure(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/user_structures/${id}`);
  }
    // Obtener el historial completo de mejoras de estructuras
    getStructureUpgradeHistory(): Observable<any> {
      return this.http.get(`${this.apiUrl}/structure_upgrade_history`);
    }
}
