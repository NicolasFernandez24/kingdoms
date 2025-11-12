import { Injectable } from '@angular/core';
import { v4 as uuidv4 } from 'uuid';


@Injectable({
  providedIn: 'root'
})
export class TokenService {
  private routeTokens: Map<string, string> = new Map();

  constructor() {}

  // Genera un UUID y lo asocia a una ruta
  generateRouteToken(route: string): string {
    const token = uuidv4();
    this.routeTokens.set(token, route); // Almacena la relación token-ruta
    return token;
  }

  // Obtiene la ruta real a partir del token
  getRouteByToken(token: string): string | undefined {
    return this.routeTokens.get(token);
  }
}
