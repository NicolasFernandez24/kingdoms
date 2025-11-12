// src/app/services/ships.service.ts
import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';
import { GameSettingsService } from './game-settings.service'; 
import { catchError,mergeMap } from 'rxjs/operators';
import { throwError,of } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class ShipsService {

  private apiUrl = `${environment.apiUrl}/ships`;  

  constructor(private http: HttpClient,  private gameSettingsService: GameSettingsService) { }
// ships.service.ts
createShipWithSettings(ownerId: number): Observable<any> {
  return this.getShipsByUserId(ownerId).pipe(
    mergeMap(existingShip => {
      return forkJoin({
        tripDuration: this.gameSettingsService.getSettingByName('duracion viaje'),
        repairCost: this.gameSettingsService.getSettingByName('costo reparacion viaje'),
        repairDuration: this.gameSettingsService.getSettingByName('reparación barco')
      }).pipe(
        mergeMap(settings => {
          const updatedShip = {
            owner_id: ownerId,
            trip_duration: settings.tripDuration,
            repair_cost: settings.repairCost,
            repair_duration: settings.repairDuration,
            status: 'available'
          };

          if (existingShip) {
            // Elimina el barco existente antes de crear uno nuevo
            return this.deleteShip(existingShip.id).pipe(
              mergeMap(() => {
                const newShip = { ...updatedShip };
                return this.http.post<any>(this.apiUrl, newShip, {
                  headers: new HttpHeaders({
                    'Content-Type': 'application/json'
                  })
                });
              })
            );
          } else {
            const newShip = { ...updatedShip };
            return this.http.post<any>(this.apiUrl, newShip, {
              headers: new HttpHeaders({
                'Content-Type': 'application/json'
              })
            });
          }
        })
      );
    }),
    catchError(error => {
      console.error('Error managing ship:', error);
      return throwError(() => new Error('Error managing ship'));
    })
  );
}



getShipsByUserId(userId: number): Observable<any> {
  return this.http.get<any>(`${this.apiUrl}/user/${userId}`).pipe(
    catchError(error => {
      // Manejar el error si no se encuentra el barco
      if (error.status === 404) {
        return of(null); // Devuelve un Observable con valor null si no hay barcos
      } else {
        return throwError(error); // Propaga otros errores
      }
    })
  );
}
  // Obtener todos los barcos
  getShips(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  // Obtener un barco por ID
  getShipById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  // Crear un nuevo barco
  createShip(ship: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, ship, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Actualizar un barco
  updateShip(id: number, ship: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, ship, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    }).pipe(
      catchError(error => {
        if (error.status === 0) {
          console.error('Server is down or unreachable.');
        } else if (error.status === 400) {
          console.error('Invalid request data.');
        } else if (error.status === 500) {
          console.error('Internal server error.');
        } else {
          console.error('Unexpected error:', error);
        }
        return throwError(error);
      })
    );
  }

  // Eliminar un barco
  deleteShip(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
