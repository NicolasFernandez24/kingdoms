import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class LandsService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Métodos para manejar lands

  // Obtener todas las lands
  getAllLands(): Observable<any> {
    return this.http.get(`${this.apiUrl}/lands`);
  }

  // Obtener una land por ID
  getLandById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/lands/${id}`);
  }

  // Crear una nueva land
  createLand(land: { name: string, zone: string, level: number, type: string, resource_type?: string, image?: string,fondo?:string }): Observable<any> {
    console.log(land)
    return this.http.post(`${this.apiUrl}/lands`, land);
  }
  getHighestCompletedLevelByZone(userId: number, zone: string): Observable<number> {
    const body = { zone };  // Mandar la zona en el cuerpo de la solicitud
    return this.http.post<{ highest_completed_level: number }>(`${this.apiUrl}/user_lands/user/${userId}/highest_completed_level`, body)
      .pipe(
        map(response => response.highest_completed_level)
      );
}

  
  canUserPurchaseLand(userId: number, landId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/user_lands/can_purchase_land`, { user_id: userId, land_id: landId }, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }
  // Actualizar una land existente
  updateLand(id: number, land: { name: string, zone: string, level: number, type: string, resource_type?: string, image?: string,fondo?:string }): Observable<any> {
    return this.http.put(`${this.apiUrl}/lands/${id}`, land);
  }
  getLandsByZone(zone: string): Observable<any[]> {
    return this.http.post<any[]>(`${this.apiUrl}/lands/zones`, { zone });
}


  // Eliminar una land por ID
  deleteLand(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/lands/${id}`);
  }

  // Métodos para manejar user_lands

  // Obtener todos los registros de user_lands
  getAllUserLands(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_lands`);
  }
  getLandsByLevelAndZone(zone: string, level: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/lands?zone=${zone}&level=${level}`);
}

  // Obtener lands de un usuario por zona
  getUserLandsByZone(userId: number, zone: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user_lands/user/${userId}/zone?zone=${zone}`);
  }
  // Obtener un registro de user_lands por ID
  getUserLandById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_lands/${id}`);
  }

  // Obtener registros de user_lands por land_id
  getUserLandsByLandId(landId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_lands/land/${landId}`);
  }
  getUserLandsByUserId(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user_lands/user/${userId}`);
  }
  getUserLandsByUserIdandLandId(userId: number,landId:number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/user_lands/user/${userId}/land/${landId}`);
  }
  // Crear un nuevo registro en user_lands
  createUserLand(userLand: { user_id: number, land_id: number,  payment_method?:string,acquired_at?: string,inteligencia?:number}): Observable<any> {
    return this.http.post(`${this.apiUrl}/user_lands`, userLand, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  
 getPurchaseHistory(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/purchase_history`);
  }

  // Eliminar un registro de user_lands
  deleteUserLand(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/user_lands/land/${id}`);
  }
  checkUserHasLand(userId: number, landId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/user_lands/user/${userId}/land/${landId}`);
  }
  checkUserHasLands(userId: number, landId: number): Observable<boolean> {
    return this.http.get<any>(`${this.apiUrl}/user_lands/user/${userId}/land/${landId}`).pipe(
      map(response => response.exists) // Extraer el campo `exists` del JSON
    );
  }
  // Verificar si el usuario puede comprar la land y realizar la compra
purchaseLand(userId: number, landId: number): Observable<any> {
  return this.http.post(`${this.apiUrl}/user_lands/purchase`, { user_id: userId, land_id: landId }, {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  });
}

}
