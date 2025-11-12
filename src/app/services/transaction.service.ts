// src/app/services/transaction.service.ts
import { environment } from '../../environments/environment';
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable,forkJoin  } from 'rxjs';
import { map } from 'rxjs/operators';
import { UserServiceService } from './user-service.service'; // Asegúrate de que la ruta sea correcta
import { ResourcesService } from './resources.service';
@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  private apiUrl = `${environment.apiUrl}/transactions`;  // URL base para el API

  constructor(private http: HttpClient, private userService: UserServiceService, private resourceService: ResourcesService) { }
 
  
  getTransactions(): Observable<any> {
    return this.http.get<any>(this.apiUrl).pipe(
      map((transactions: any[]) => {
        // Usa forkJoin para hacer múltiples solicitudes en paralelo
        const userRequests = transactions.map(transaction => this.userService.getUserById(transaction.user_id));
        const resourceRequests = transactions.map(transaction => this.resourceService.getResourceById(transaction.resource_id));

        return forkJoin(userRequests.concat(resourceRequests)).pipe(
          map((responses: any[]) => {
            const users = responses.slice(0, transactions.length);
            const resources = responses.slice(transactions.length);

            return transactions.map(transaction => ({
              ...transaction,
              user: users.find(user => user.id === transaction.user_id),
              resource: resources.find(resource => resource.id === transaction.resource_id)
            }));
          })
        );
      })
    );
  }

  // Obtener una transacción por ID
  getTransactionById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/${id}`);
  }

  // Crear una nueva transacción
  createTransaction(transaction: any): Observable<any> {
    return this.http.post<any>(this.apiUrl, transaction, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Actualizar una transacción
  updateTransaction(id: number, transaction: any): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${id}`, transaction, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Eliminar una transacción
  deleteTransaction(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}
