import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class UserRankingScoresService {
  private apiUrl = `${environment.apiUrl}`; // Ajusta la URL base según tu configuración

  constructor(private http: HttpClient) {}

  // Obtener todos los registros de user_ranking_scores con username
  getAllRankingScores(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_ranking_scores`);
  }

  // Obtener un registro de user_ranking_scores por user_id con username
  getRankingScoreByUserId(userId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_ranking_scores/user/${userId}`);
  }

  // Obtener registros de user_ranking_scores ordenados por prosperity_score con username
  getRankingScoresByProsperity(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_ranking_scores/prosperity`);
  }

  // Obtener registros de user_ranking_scores ordenados por gold_nugget_score con username
  getRankingScoresByGoldNugget(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_ranking_scores/gold_nugget`);
  }

  // Obtener registros de user_ranking_scores ordenados por emerald_score con username
  getRankingScoresByEmerald(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_ranking_scores/emerald`);
  }

  // Obtener registros de user_ranking_scores ordenados por ruby_score con username
  getRankingScoresByRuby(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_ranking_scores/ruby`);
  }

  // Obtener registros de user_ranking_scores ordenados por sapphire_score con username
  getRankingScoresBySapphire(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user_ranking_scores/sapphire`);
  }
}
