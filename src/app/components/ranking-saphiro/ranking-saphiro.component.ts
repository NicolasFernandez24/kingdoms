


import { Component, OnInit } from '@angular/core';
import { UserServiceService } from '../../services/user-service.service';
import { ResourcesService } from '../../services/resources.service';
import { ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { TranslateService } from '@ngx-translate/core';
import { LandsService } from '../../services/lands-service.service';

import { TechnologiesService } from '../../services/technologies.service';
import { AllianceService } from '../../services/alliance-service.service';
import { StructuresService } from '../../services/structure.service';
import { UserStructureService } from '../../services/user-structure.service';
import { GameSettingsService } from '../../services/game-settings.service';
import { UserRankingScoresService } from '../../services/user-ranking-scores.service';
import { forkJoin } from 'rxjs';
import { TokenService } from '../../services/token.service';
import { TournamentService } from '../../services/tournament.service';
interface Resource {
  id: number;
  name: string;
  image: string;
  quantity: number;
}
@Component({
  selector: 'app-ranking-saphiro',
  templateUrl: './ranking-saphiro.component.html',
  styleUrl: './ranking-saphiro.component.css'
})
export class RankingSaphiroComponent {


  users: any[] = [];
  userScores: { userId: number; username: string; sapphires: number }[] = [];
  loading: boolean = true; // Estado del loader
  userId: number = 0;
  user: any = {};
  userRankPosition: number | null = null;
  currentUserName: string = ''; // Nombre del usuario actual
  currentSection: string = 'ranking';
  isTournamentAvailable: boolean = false;
  hasPortLand: boolean = false;
  tournaments: any[] = [];
  pageSize = 100; // Tamaño de la página
  currentPage = 1; // Página actual

  constructor(
    private userService: UserServiceService,
    private resourcesService: ResourcesService,
    private cd: ChangeDetectorRef,
    private router: Router,
    private translate: TranslateService,
    private landsService: LandsService,
    private userRankingScoreService:UserRankingScoresService,
    private allianceService: AllianceService,
    private tokenService:TokenService,
    private tournamentService: TournamentService,
    private userStructureService: UserStructureService,

  ) { translate.setDefaultLang('en');}

  ngOnInit() {

    this.userId = Number(localStorage.getItem('user_id'));
    this.loadUsers(); // Cargar usuarios al iniciar el componente
    this.loadTournaments()
    this.loadUserDetails();
  }
  get paginatedUserScores() {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.userScores.slice(startIndex, startIndex + this.pageSize);
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }

  goToNextPage() {
    if (this.currentPage * this.pageSize < this.userScores.length) {
      this.currentPage++;
    }
  }

  goToPreviousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }
  goToTutorial(): void {
    window.open('https://bylotuz.gitbook.io/kingdoms/', '_blank'); // Cambia la URL por la correcta
  }
  
  goToComprarGold(): void {
    window.open('https://bylotuz.org/medieval-shop/', '_blank'); // Cambia la URL por la correcta
  }
  
  // Función para redirigir a la página de Ranking
  goToRanking(): void {
    this.router.navigate(['/ranking']);
  }
  loadUserDetails() {
    this.userService.getUserById(this.userId).subscribe(user => {
      this.currentUserName=user.username
      this.user = user;
      this.loadUserResourcesdetail();
      this.checkIfHasPortLand();
    });
  }
  loadUserResourcesdetail() {
    this.resourcesService.getAllResources().subscribe((allResources: Resource[]) => {
      this.resourcesService.getResourcesByUser(this.user.id).subscribe((userResources: Resource[]) => {
        const userResourceIds = userResources.map(res => res.id);
        this.user.resources = allResources.map((resource: Resource) => {
          const userResource = userResources.find(ur => ur.id === resource.id);
          return {
            id: resource.id,
            name: resource.name,
            image: `assets/${resource.image}`, // Asegúrate de que la ruta sea correcta
            quantity: userResource ? userResource.quantity : 0
          };
        });
      });
    });
  }
  loadTournaments(): void {
    this.tournamentService.getAllTournaments().subscribe(
      (data) => {
        this.tournaments = data;
        this.checkIfTournamentAvailable();
      },
      (error) => {
        console.error('Error al cargar los torneos', error);
      }
    );
  }
  setCurrentSection(section: string): void {
    this.currentSection = section;
  }
  
  checkIfTournamentAvailable(): void {
    this.isTournamentAvailable = this.tournaments.some(tournament => tournament.status === 'open');
  }
  goToTournament(): void {
    // Redirigir al componente de torneos
    // Aquí puedes usar router.navigate si deseas navegar programáticamente
    this.router.navigate(['/tournament']);
  }
  logout() {

    localStorage.removeItem('user_id');
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }


  async loadUsers() {
    this.loading = true; // Mostrar loader al iniciar la carga
    try {
      this.users = await this.userService.getUsers().toPromise(); // Cargar todos los usuarios
      await this.calculateGoldNuggetRanking(); // Calcular el ranking después de cargar los usuarios
    } catch (error) {
      console.error('Error loading users:', error);
      this.loading = false; // Ocultar loader en caso de error
    }
  }
  goToMyRanking() {
    // Suponiendo que tienes el usuario actual disponible
    const userIndex = this.userScores.findIndex(user => user.username === this.user.username);
    
    if (userIndex !== -1) {
      const page = Math.floor(userIndex / this.pageSize) + 1; // Calcula la página en la que se encuentra el usuario
      this.currentPage = page; // Cambia a la página correspondiente
    }
  }
  
  async calculateGoldNuggetRanking() {
    try {
      // Mostrar el estado de carga
      this.loading = true;
  
      // Llamar al servicio para obtener los puntajes ordenados por sapphire_score
      const response = await this.userRankingScoreService.getRankingScoresBySapphire().toPromise();
  
      // Asignar el resultado a userScores con los datos que vienen de la respuesta de la API
      this.userScores = response.map((user: any) => ({
        userId: user.id,
        username: user.username,
        sapphires: user.sapphire_score, // Asegúrate de usar el nombre correcto del campo
      }));
  
      console.log('Fetched userScores from API:', this.userScores);
  
      // Calcular la posición del usuario actual en el ranking
      const currentUserIndex = this.userScores.findIndex(user => user.username === this.currentUserName);
      this.userRankPosition = currentUserIndex !== -1 ? currentUserIndex + 1 : null;
  
      console.log('Current user rank position:', this.userRankPosition); // Log para verificar la posición
  
      // Finalizar el estado de carga
      this.loading = false;
  
      // Detectar cambios para actualizar la vista
      this.cd.detectChanges();
    } catch (error: unknown) {
      // Log de error en caso de que falle la llamada a la API
      console.error('Error fetching ranking scores:', error);
      this.handleError(error, -1, 'rankingScores'); // Usa -1 como ID predeterminado
      this.loading = false; // Finalizar el estado de carga incluso en error
    }
  }
  

  handleError(error: unknown, userId: number, context: string) {
    if (error instanceof HttpErrorResponse) {
      if (error.status !== 404) {
        console.error(`Error fetching ${context} for user ${userId}: ${error.message}`);
      }
    } else if (error instanceof Error) {
      console.error(`Error fetching ${context} for user ${userId}: ${error.message}`);
    } else {
      console.error(`Unknown error fetching ${context} for user ${userId}:`, error);
    }
  }

  goToAlliances() {
    this.router.navigate(['/alliances']);
  }
  goToCuartel() {
    this.router.navigate(['/cuartel']);
  }
  checkIfHasPortLand() {
    this.landsService.getUserLandsByUserId(this.user.id).subscribe({
        next: lands => {
            // Comprobar si hay algún tipo de tierra "Port"
            this.hasPortLand = lands.some((land: any) => land.type === 'Port');
        },
        error: err => {
            console.error('Error fetching user lands:', err);
            this.hasPortLand = false; // O manejar el error de otra manera
        }
    });
  }

  sellResources() {
    if (!this.hasPortLand) {
      alert('Debes tener una land tipo Port para vender recursos.');
    } else {
      
      
  const token = this.tokenService.generateRouteToken('/sell-resources');
      this.router.navigate(['/token', token]); // Navegar usando el token
    }
  }
}
