import { Component, OnInit } from '@angular/core';
import { UserServiceService } from '../../services/user-service.service';
import { ResourcesService } from '../../services/resources.service';
import { LandsService } from '../../services/lands-service.service';
import { ChangeDetectorRef } from '@angular/core';
import { TechnologiesService } from '../../services/technologies.service';
import { AllianceService } from '../../services/alliance-service.service';
import { StructuresService } from '../../services/structure.service';
import { UserStructureService } from '../../services/user-structure.service';
import { GameSettingsService } from '../../services/game-settings.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { TokenService } from '../../services/token.service';
import { TournamentService } from '../../services/tournament.service';
import { TranslateService } from '@ngx-translate/core';
interface Resource {
  id: number;
  name: string;
  image: string;
  quantity: number;
}
@Component({
  selector: 'app-rankings',
  templateUrl: './rankings.component.html',
  styleUrls: ['./rankings.component.css']
})
export class RankingsComponent implements OnInit {
  currentSection: string = 'ranking';
  isTournamentAvailable: boolean = false;
  hasPortLand: boolean = false;
  tournaments: any[] = [];
  userId: number = 0;
  user: any = {};
  constructor(
    private userService: UserServiceService,
    private resourcesService: ResourcesService,
    private landsService: LandsService,
    private cd: ChangeDetectorRef,
    private allianceService: AllianceService,
    private tokenService:TokenService,
    private tournamentService: TournamentService,
    private userStructureService: UserStructureService,
    private router:Router,
    private translate: TranslateService,
  ) {  translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.userId = Number(localStorage.getItem('user_id'));
    this.loadTournaments()
    this.loadUserDetails();
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  loadUserDetails() {
    this.userService.getUserById(this.userId).subscribe(user => {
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

  // Navegar a los diferentes rankings
  goToPropertyRanking() {
    this.router.navigate(['/property-ranking']);
  }

  goToGoldNuggetRanking() {
    this.router.navigate(['/gold-nugget-ranking']);
  }

  goToSapphireRanking() {
    this.router.navigate(['/sapphire-ranking']);
  }

  goToEmeraldRanking() {
    this.router.navigate(['/emerald-ranking']);
  }

  goToRubyRanking() {
    this.router.navigate(['/ruby-ranking']);
  }

  goToTutorial(): void {
    window.open('https://bylotuz.gitbook.io/kingdoms/', '_blank');
  }

  goToComprarGold(): void {
    window.open('https://bylotuz.org/medieval-shop/', '_blank');
  }
}
