import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class AllianceNewsService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todas las noticias de una alianza
  getNewsByAlliance(alliance_id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/alliance_news/alliance/${alliance_id}`);
  }

  // Obtener una noticia por ID
  getNewsById(newsId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/alliance_news/${newsId}`);
  }

  // Crear una nueva noticia
  createNews(news: { alliance_id: number, message: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/alliance_news`, news, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Actualizar una noticia existente
  updateNews(newsId: number, news: { title: string, content: string }): Observable<any> {
    return this.http.put(`${this.apiUrl}/alliance_news/${newsId}`, news, {
      headers: new HttpHeaders({
        'Content-Type': 'application/json'
      })
    });
  }

  // Eliminar una noticia por ID
  deleteNews(newsId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/alliance_news/${newsId}`);
  }
}
