import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class LandResourceService {
  private apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) { }

  // Obtener todos los land_resources
  getLandResources(): Observable<any> {
    return this.http.get(`${this.apiUrl}/land_resources`);
  }


  // Obtener land_resources por land_id
  getLandResourcesByLandId(landId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/land_resources/land/${landId}`);
  }

  // Obtener land_resources por resource_id
  getLandResourcesByResourceId(resourceId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/land_resources/resource/${resourceId}`);
  }
 
  // Obtener un land_resource por ID
  getLandResourceById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/land_resources/${id}`);
  }

  // Crear un nuevo land_resource
  createLandResource(landResource: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/land_resources`, landResource);
  }

  // Actualizar un land_resource
  updateLandResource(id: number, landResource: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/land_resources/${id}`, landResource);
  }

  // Eliminar un land_resource
  deleteLandResource(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/land_resources/${id}`);
  }
}
