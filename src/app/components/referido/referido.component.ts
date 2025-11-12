// referido.component.ts
import { Component, OnInit } from '@angular/core';
import { UserServiceService } from '../../services/user-service.service';
import { ActivatedRoute, Router } from '@angular/router';
import { UserSoldadosService } from '../../services/user-soldados-service.service';
import { SoldadosService } from '../../services/soldados-service.service';
import { TranslateService } from '@ngx-translate/core';
import { ResourcesService } from '../../services/resources.service';
import { ReferidosService } from '../../services/referidos.service';

import { MatDialog } from '@angular/material/dialog';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LandsService } from '../../services/lands-service.service';
import { forkJoin } from 'rxjs';
import { TokenService } from '../../services/token.service';
import { TournamentService } from '../../services/tournament.service';
interface Recompensa {
  recompensa_id: number;
  recompensa: string;
  cantidad: number;
  referidos: number;
  grado: string;
  reclamado:number;
}

interface Resource {
  id: number;
  name: string;
  image: string;
  quantity: number;
}
export interface Referido {
  id: number;              // ID del registro de referido
  referido_id: number;     // ID del usuario referido
  referidor_id: number;    // ID del usuario que refiere
  grado: string;           // Grado del referido (Silver, Gold, VIP)
  username: string;        // Nombre de usuario del referido
  email: string;           // Correo electrónico del referido
  created_at: string;      // Fecha de creación
  updated_at: string;      // Fecha de actualización
}


@Component({
  selector: 'app-referido',
  templateUrl: './referido.component.html',
  styleUrls: ['./referido.component.css']
})
export class ReferidoComponent implements OnInit {
  referralLink: string = '';
  errorMessage: string = '';
  userId: number = 0;
  userSoldados: any[] = [];
  soldadosData: any[] = [];
  hasSoldiers: boolean = false;
  user: any = {};
  hasPortLand: boolean = false;
  recompensasSilver: Recompensa[] = [];
  recompensasGold: Recompensa[] = [];
  recompensasVip: Recompensa[] = [];
  cantidadReferidosSilver: number = 0;
  cantidadReferidosGold: number = 0;
  cantidadReferidosVip: number = 0;
  referidosSilver: Referido[] = [];
  referidosGold: Referido[] = [];
  referidosVip: Referido[] = [];
  isModalOpen: boolean = false;
  showRecompensas: boolean = true; // Para controlar qué vista mostrar
  referidos: any[] = []; // Para almacenar los referidos
  isLoading = false; 
  mensajeExito = ''; // Variable para almacenar el mensaje de éxito
mostrarExito = false; // Variable para controlar la visibilidad del cartel
isMaxLevel=false;
loadingRecompensaId: number | null = null;
tournaments: any[] = [];
isTournamentAvailable: boolean = false;
currentSection: string = 'perfil';
isProcessing: boolean = false;
processingRewardId: number | null = null;
  constructor(
    private userService: UserServiceService,
    private router: Router,
    private userSoldadosService: UserSoldadosService,
    private referidosService: ReferidosService,
    private translate: TranslateService,
    private resourseService: ResourcesService,

    private dialog: MatDialog,
    private landsService: LandsService,
    private tokenService:TokenService,
    private tournamentService: TournamentService
  ) { translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.userId = Number(localStorage.getItem('user_id'));
    if (this.userId) {
      this.loadUser();
      this.loadRecompensasDisponiblesYReferidos();
  }
  this.loadTournaments()
    this.generateReferralLink();
  }
  setCurrentSection(section: string): void {
    this.currentSection = section;
  }
  getIcon(recompensa: string): string {
    switch (recompensa.toLowerCase()) {
      case 'silver coin':
        return 'assets/silver.jfif';
      case 'royal gold':
        return 'assets/gold.jfif';
      case 'guerrero':
        return 'assets/images/Guerrero.gif';
      case 'arquero':
        return 'assets/images/Arquero.gif';
      case 'mago':
        return 'assets/images/Mago.gif';
      case 'gold nugget':
        return 'assets/images/Gold_Nugget.png';
      case 'ruby':
        return 'assets/images/Ruby.png';
      case 'esmerald':
        return 'assets/images/Emerald.png';
      case 'sapphire':
        return 'assets/images/Sapphire.png';
      default:
        return 'assets/default-icon.png'; // Icono por defecto si no coincide con ninguna recompensa
    }
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  loadRecompensasDisponiblesYReferidos(): void {
    this.referidosService.getRecompensasDisponiblesYReferidos(this.userId).subscribe(response => {
      // Desglosar recompensas por grado y estado de reclamado
      const recompensas: Recompensa[] = response.recompensas;
  
      // Filtrar y ordenar recompensas según el grado y el estado de reclamado
      this.recompensasSilver = recompensas
        .filter(r => r.grado === 'silver' ) // No reclamadas
        .sort((a, b) => a.referidos - b.referidos);
  
      this.recompensasGold = recompensas
        .filter(r => r.grado === 'gold' ) // No reclamadas
        .sort((a, b) => a.referidos - b.referidos);
  
      this.recompensasVip = recompensas
        .filter(r => r.grado === 'vip' ) // No reclamadas
        .sort((a, b) => a.referidos - b.referidos);
  
      // Asignar la cantidad de referidos por grado
      this.cantidadReferidosSilver = response.cantidad_referidos.cantidad_referidos_silver;
      this.cantidadReferidosGold = response.cantidad_referidos.cantidad_referidos_gold;
      this.cantidadReferidosVip = response.cantidad_referidos.cantidad_referidos_vip;
  
    });
  }
  
  loadReferidos(): void {
    this.referidosService.getReferidosDetalleByReferidor(this.userId).subscribe((data: Referido[]) => {
      this.referidos = data;

      // Filtra los referidos por grado
      this.referidosSilver = data.filter(ref => ref.grado === 'silver');
      this.referidosGold = data.filter(ref => ref.grado === 'gold');
      this.referidosVip = data.filter(ref => ref.grado === 'vip');
      
      // Calcula cantidades
      this.cantidadReferidosSilver = this.referidosSilver.length;
      this.cantidadReferidosGold = this.referidosGold.length;
      this.cantidadReferidosVip = this.referidosVip.length;
    });
  }


  toggleView(): void {
    this.showRecompensas = !this.showRecompensas;
    if (!this.showRecompensas) {
      this.loadReferidos(); // Cargar referidos solo si se cambia a la vista de referidos
    }
  }

  reclamarRecompensa(recompensaId: number): void {
    this.processingRewardId = recompensaId;
    if (this.isProcessing) return; // Evitar múltiples clics
    this.isProcessing = true; // Indicar que el proceso ha comenzado
  
    this.referidosService.reclamarRecompensa(this.userId, recompensaId).subscribe({
      next: () => {
        // Código para mostrar el modal
        const modal = document.getElementById('modal');
        const modalBackground = document.getElementById('modalBackground');
        if (modal) modal.style.display = 'flex';
        if (modalBackground) modalBackground.style.display = 'block';
  
        // Cerrar el modal y recargar la página al hacer clic en "Aceptar"
        const closeModal = document.getElementById('closeModal');
        if (closeModal) {
          closeModal.addEventListener('click', () => {
            if (modal) modal.style.display = 'none';
            if (modalBackground) modalBackground.style.display = 'none';
            window.location.reload(); // Recargar la página
          });
        }
        this.isProcessing = false; // Restablecer el estado de procesamiento
        this.processingRewardId = null; // Reiniciar si hay un error
      },
      error: err => {
        console.error('Error al reclamar la recompensa', err);
        this.isProcessing = false; // Restablecer el estado en caso de error
        this.processingRewardId = null; // Reiniciar si hay un error
      }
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

  loadUser() {
    this.userId = Number(localStorage.getItem('user_id'));
    if (this.userId) {
      this.userService.getUserById(+this.userId).subscribe(user => {
        this.user = user;
        this.loadUserResources();
        this.checkIfHasPortLand();
      });
    }
  }
  loadUserResources() {
    this.resourseService.getAllResources().subscribe((allResources: Resource[]) => {
      this.resourseService.getResourcesByUser(this.userId).subscribe((userResources: Resource[]) => {
        const userResourceIds = userResources.map(res => res.id);
        this.user.resources = allResources.map((resource: Resource) => {
          const userResource = userResources.find(ur => ur.id === resource.id);
          return {
            id: resource.id,
            name: resource.name,
            image: `assets/${resource.image}`,
            quantity: userResource ? userResource.quantity : 0
          };
        });
      });
    });
  }
  goToHome(): void {
    this.router.navigate(['/home']);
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

  sellResources() {
    if (!this.hasPortLand) {
      alert('Debes tener una land tipo Port para vender recursos.');
    } else {
      
      
  const token = this.tokenService.generateRouteToken('/sell-resources');
      this.router.navigate(['/token', token]); // Navegar usando el token
    }
  }
  generateReferralLink(): void {
    const userId = Number(localStorage.getItem('user_id'));
    if (userId) {
      this.referralLink = `${window.location.origin}/register?ref=${userId}`;
    } else {
      this.errorMessage = 'Usuario no identificado para crear link de referido.';
    }
  }

  copyToClipboard(): void {
    navigator.clipboard.writeText(this.referralLink)
      .then(() => alert('¡Enlace copiado al portapapeles!'))
      .catch(err => console.error('Error al copiar el enlace:', err));
  }
}
