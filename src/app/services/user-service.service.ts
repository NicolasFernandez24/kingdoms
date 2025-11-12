import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ResourcesService } from './resources.service';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class UserServiceService {
  private apiUrl = `${environment.apiUrl}`;
  constructor(private http: HttpClient,private resourcesService:ResourcesService) { }
  // Rutas para el manejo de usuarios
  getUsers(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users`);
  }

  getUserById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/${id}`);
  }

    // Crear un nuevo usuario
    createUser(user: { username: string, email: string, password: string, wallet_metamask_bsc: string,referrerId?:number }): Observable<any> {
      return new Observable(observer => {
        this.http.post(`${this.apiUrl}/users`, user).subscribe(
          (response: any) => {
            if (response && response.id) {
              // Si el usuario se creó exitosamente, crea registros en user_resources
              this.resourcesService.getAllResources().subscribe((resources) => {
                resources.forEach((resource: any) => {
                  const userResource = {
                    user_id: response.id,
                    resource_id: resource.id,
                    quantity: 0 // Cantidad inicial en 0
                  };
                  this.resourcesService.createUserResource(userResource).subscribe(() => {
                    // Éxito en la creación de user_resources
                  }, (error) => {
                    console.error('Error creating user_resource', error);
                  });
                });
              });
  
              observer.next(response); // Devuelve la respuesta del usuario creado
            } else {
              observer.error('Error en la creación del usuario');
            }
          },
          (error) => {
            observer.error('Error en la creación del usuario');
          }
        );
      });
    }
  
  updateUser(id: number, user: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/users/${id}`, user);
  }
  
  checkUsernameExists(username: string): Observable<{ exists: boolean }> {
    return this.http.post<{ exists: boolean }>(`${this.apiUrl}/users/check-username`, { username });
  }
  

checkOldPassword(userId: number, oldPassword: string): Observable<{ valid: boolean }> {
  return this.http.post<{ valid: boolean }>(`${this.apiUrl}/users/${userId}/check-password`, { oldPassword });
}



  deleteUser(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${id}`);
  }
  loginUser(credentials: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, credentials, {
      headers: { 'Content-Type': 'application/json' }
    });
  }
  updateUserRoyalGold(id: number, newBalance: number): Observable<any> {
    const updateData = { balance_royal_gold: newBalance };
    return this.http.put(`${this.apiUrl}/users/${id}/royal`, updateData);
  }
  
  recoverPassword(data: { email: string }) {
    return this.http.post<any>('https://kingdoms.bylotuz.org/kingdomsApi/recovery', data);
  }

  resetPassword(data: { token: string, password: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/reset-password`, data);
  }
}
