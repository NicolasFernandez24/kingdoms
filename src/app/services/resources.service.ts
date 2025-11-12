import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class ResourcesService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Métodos para manejar resources

  // Obtener todos los recursos
  getAllResources(): Observable<any> {
    return this.http.get(`${this.apiUrl}/resources`);
  }

  // Obtener un recurso por ID
  getResourceById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/resources/${id}`);
  }

  // Crear un nuevo recurso
  createResource(resource: { name: string, value_silver: number, value_royal_gold: number,image:string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/resources`, resource);
  }

  // Actualizar un recurso existente
  updateResource(id: number, resource: { name: string, value_silver: number, value_royal_gold: number,image:string  }): Observable<any> {
    return this.http.put(`${this.apiUrl}/resources/${id}`, resource);
  }

  // Eliminar un recurso por ID
  deleteResource(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/resources/${id}`);
  }

  // Métodos para manejar user_resources

  // Obtener todos los registros de user_resources
  getAllUserResources(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_resources`);
  }

  // Obtener un registro de user_resources por ID
  getUserResourceById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_resources/${id}`);
  }


  getResourcesByUser(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user_resources/user/${userId}`);
  }

  // Obtener recursos por resource_id
  getResourcesByResource(resourceId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_resources/resource/${resourceId}`);
  }
  // Crear un nuevo registro en user_resources
  createUserResource(userResource: { user_id: number, resource_id: number, quantity: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/user_resources`, userResource, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }


 // Actualizar un registro de user_resources
updateUserResource(resourceId: number, userResource: { user_id: number, quantity: number }): Observable<any> {
  console.log(userResource)
  return this.http.put(`${this.apiUrl}/user_resources/${resourceId}`, userResource, {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  });
}

 
  // Eliminar un registro de user_resources
  deleteUserResource(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/user_resources/resource/${id}`);
  }
  getResourceHistorial(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_resources/resource_historial`);
  }
}
