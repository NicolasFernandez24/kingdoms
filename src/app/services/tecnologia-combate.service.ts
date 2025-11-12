import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { forkJoin } from 'rxjs';
import {  switchMap } from 'rxjs/operators';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
export interface TecnologiaCombate {
  tecnologia_combate_id: number;
  nombre: string; // Asegúrate de que este nombre coincida con los que estás buscando
  beneficio: number; // O el tipo correcto para el beneficio
  // Agrega otras propiedades si es necesario
}


@Injectable({
  providedIn: 'root'
})
export class TecnologiaCombateService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Métodos para manejar tecnologías de combate

  // Obtener todas las tecnologías de combate
  getAllTecnologias(): Observable<any> {
    return this.http.get(`${this.apiUrl}/tecnologia_combate`);
  }

  // Obtener una tecnología de combate por ID
  getTecnologiaById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/tecnologia_combate/${id}`);
  }

  // Obtener niveles de tecnología de combate por tecnología_id
  getNivelesByTecnologiaId(tecnologiaId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/tecnologia_combate/${tecnologiaId}/niveles`);
  }

  // Crear una nueva tecnología de combate
  createTecnologia(tecnologia: { nombre: string, id_soldado: number, precio: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/tecnologia_combate`, tecnologia, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Actualizar un registro de tecnología de combate
  updateTecnologia(id: number, tecnologia: { nombre: string, id_soldado: number, precio: number }): Observable<any> {
    return this.http.put(`${this.apiUrl}/tecnologia_combate/${id}`, tecnologia, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Eliminar un registro de tecnología de combate
  deleteTecnologia(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/tecnologia_combate/${id}`);
  }

  // Obtener tecnologías de combate del usuario
  getTecnologiasByUserId(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/tecnologia_combate/user/${userId}`);
  }
  getTecnologiasByAlianzaId(alianzaId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/tecnologia_combate/alianza/${alianzaId}`);
  }
  // Crear un nuevo registro en tecnologia_combate_user
  // Crear un nuevo registro en tecnologia_combate_user (puede recibir user_id o alianza_id)
createTecnologiaUser(tecnologiaUser: { user_id?: number, alianza_id?: number, tecnologia_combate_id: number, beneficio: number, level: number, precio: number }): Observable<any> {
  return this.http.post(`${this.apiUrl}/tecnologia_combate_user`, tecnologiaUser, {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  });
}

// Actualizar un registro de tecnologia_combate_user (puede recibir user_id o alianza_id)
updateTecnologiaUser(tecnologiaUser: { user_id?: number, alianza_id?: number, tecnologia_combate_id: number, beneficio: number, level: number, precio: number }): Observable<any> {
  return this.http.put(`${this.apiUrl}/tecnologia_combate_user`, tecnologiaUser, {
    headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  });
}


  // Eliminar un registro de tecnologia_combate_user
  deleteTecnologiaUser(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/tecnologia_combate_user/${id}`);
  }
  getTecnologiaBeneficio(userId: number, tipoSoldado: string): Observable<{ ataque: number, vida: number }> {
    let tecnologiaNombreAtaque = '';
    let tecnologiaNombreVida = '';
  
    switch (tipoSoldado) {
      case 'Mago':
        tecnologiaNombreAtaque = 'Ataque Mago';
        tecnologiaNombreVida = 'Vida Mago';
        break;
      case 'Guerrero':
        tecnologiaNombreAtaque = 'Ataque Guerrero';
        tecnologiaNombreVida = 'Vida Guerrero';
        break;
      case 'Arquero':
        tecnologiaNombreAtaque = 'Ataque Arquero';
        tecnologiaNombreVida = 'Vida Arquero';
        break;
    }
  
    return this.getTecnologiasByUserId(userId).pipe(
      map(tecnologias => {
        console.log('Tecnologías obtenidas:', tecnologias); // Log para ver las tecnologías obtenidas
  
        // Aquí especificamos el tipo de `t` como `TecnologiaCombate`
        const ataqueTecnologia = tecnologias.find((t: TecnologiaCombate) => t.nombre === tecnologiaNombreAtaque);
        const vidaTecnologia = tecnologias.find((t: TecnologiaCombate) => t.nombre === tecnologiaNombreVida);
  
        console.log('Beneficio de ataque:', ataqueTecnologia?.beneficio); // Log para beneficio de ataque
        console.log('Beneficio de vida:', vidaTecnologia?.beneficio); // Log para beneficio de vida
  
        return {
          ataque: ataqueTecnologia ? ataqueTecnologia.beneficio : 0,
          vida: vidaTecnologia ? vidaTecnologia.beneficio : 0,
        };
      }),
      catchError(err => {
        console.error('Error obteniendo beneficio de tecnología:', err);
        return of({ ataque: 0, vida: 0 });
      })
    );
  }
  getTecnologiaBeneficioAlianza(alianzaId: number, tipoSoldado: string): Observable<{ ataque: number, vida: number }> {
    let tecnologiaNombreAtaque = '';
    let tecnologiaNombreVida = '';
  
    switch (tipoSoldado) {
      case 'Mago':
        tecnologiaNombreAtaque = 'Ataque Mago';
        tecnologiaNombreVida = 'Vida Mago';
        break;
      case 'Guerrero':
        tecnologiaNombreAtaque = 'Ataque Guerrero';
        tecnologiaNombreVida = 'Vida Guerrero';
        break;
      case 'Arquero':
        tecnologiaNombreAtaque = 'Ataque Arquero';
        tecnologiaNombreVida = 'Vida Arquero';
        break;
    }
  
    // Supongamos que tienes un método para obtener tecnologías por id de alianza
    return this.getTecnologiasByAlianzaId(alianzaId).pipe(
      map(tecnologias => {
        console.log('Tecnologías obtenidas:', tecnologias); // Log para ver las tecnologías obtenidas
  
        // Aquí especificamos el tipo de `t` como `TecnologiaCombate`
        const ataqueTecnologia = tecnologias.find((t: TecnologiaCombate) => t.nombre === tecnologiaNombreAtaque);
        const vidaTecnologia = tecnologias.find((t: TecnologiaCombate) => t.nombre === tecnologiaNombreVida);
  
        console.log('Beneficio de ataque:', ataqueTecnologia?.beneficio); // Log para beneficio de ataque
        console.log('Beneficio de vida:', vidaTecnologia?.beneficio); // Log para beneficio de vida
  
        return {
          ataque: ataqueTecnologia ? ataqueTecnologia.beneficio : 0,
          vida: vidaTecnologia ? vidaTecnologia.beneficio : 0,
        };
      }),
      catchError(err => {
        console.error('Error obteniendo beneficio de tecnología:', err);
        return of({ ataque: 0, vida: 0 });
      })
    );
}

  
}

