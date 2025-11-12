import { Component, OnInit } from '@angular/core';
import { SoldadosAlianzaService } from '../../services/soldados-alianza.service';
import { UserServiceService } from '../../services/user-service.service';
import { ResourcesService } from '../../services/resources.service';
import { Router } from '@angular/router';
import { AllianceService } from '../../services/alliance-service.service';
import { SoldadosService } from '../../services/soldados-service.service';
import { LandsService } from '../../services/lands-service.service';
import { forkJoin } from 'rxjs';
import { TokenService } from '../../services/token.service';
import { TournamentService } from '../../services/tournament.service';
import { TranslateService } from '@ngx-translate/core';
export interface Soldado {
  id: number;
  tipo: string;
  fuerza: number;
  vida: number;
  precio: number;
  imagen: string;
  cantidadAComprar: number;
}

interface Resource {
  id: number;
  name: string;
  image: string;
  quantity: number;
}

@Component({
  selector: 'app-comprar-soldados-alianza',
  templateUrl: './comprar-soldados-alianza.component.html',
  styleUrls: ['./comprar-soldados-alianza.component.css']
})
export class ComprarSoldadosAlianzaComponent implements OnInit {
  alianzaId: number = 0; // Almacenar el ID de la alianza
  availableSoldados: Soldado[] = [];
  user: any = {};
  userAlliance: any = {}; // Para almacenar la alianza del usuario
  isLeader: boolean = false; // Para verificar si el usuario es líder de la alianza
  mostrarModalCompraExitosa: boolean = false;
  tipoSoldadoComprado: string = '';
  cantidadComprada: number = 0;
  totalPrecioComprado: number = 0;
  isLoading: boolean = false;  
  hasPortLand: boolean = false;
  tournaments: any[] = [];
  isTournamentAvailable: boolean = false;
  currentSection: string = 'alianza';
  constructor(
    private soldadosAlianzaService: SoldadosAlianzaService,
    private userService: UserServiceService,
    private resourceService: ResourcesService,
    private allianceService: AllianceService, // Inyectar el servicio de alianzas
    private router: Router,
    private soldadosService: SoldadosService,
    private landsService: LandsService,
    private tokenService:TokenService,
    private tournamentService: TournamentService,
    private translate: TranslateService,
  ) {  translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.loadUser();
    this.loadUserAlliance(); // Cargar la alianza del usuario
    this.loadAvailableSoldados();
    this.loadTournaments()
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
    const userId = Number(localStorage.getItem('user_id')); 
    if (userId) {
      this.userService.getUserById(userId).subscribe(user => {
        this.user = user;
        this.checkIfHasPortLand();
      });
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
  loadAvailableSoldados() {
    this.soldadosService.getAllSoldados().subscribe(soldados => {
      this.availableSoldados = soldados.map(soldado => ({
        ...soldado,
        imagen: `assets/images/${soldado.tipo}.gif`,
        cantidadAComprar: 0
      }));
    });
  }

  loadUserAlliance() {
    const userId = Number(localStorage.getItem('user_id')); // Obtener el ID del usuario
    this.allianceService.getAllianceByUserId(userId).subscribe(alliance => {
      if (alliance) {
        this.userAlliance = alliance;
        this.isLeader = this.userAlliance.role === 'leader';
        this.alianzaId = alliance.id; // Establecer el ID de la alianza
      }
    });
  }

  comprarSoldado(soldado: Soldado) {
    const cantidad = soldado.cantidadAComprar;
    const totalPrecio = cantidad * soldado.precio;
    
    if (cantidad > 0) {
      if (this.userAlliance.balance_silver_coin >= totalPrecio) {
        this.isLoading = true;  // Inicia la pantalla de carga

        this.soldadosAlianzaService.addSoldadoAlianza({
          alianza_id: this.alianzaId,
          soldado_id: soldado.id,
          cantidad
        }).subscribe(response => {
          this.userAlliance.balance_silver_coin -= totalPrecio;

          this.allianceService.updateAlliance(this.userAlliance.id, {
            balance_silver_coin: this.userAlliance.balance_silver_coin,
            balance_royal_gold:this.userAlliance.balance_royal_gold,
            name: this.userAlliance.name,
            description: this.userAlliance.description,

            aporte: this.userAlliance.aporte,
            donations_unlocked: this.userAlliance.donations_unlocked
          }).subscribe(updateResponse => {
            this.tipoSoldadoComprado = soldado.tipo;
            this.cantidadComprada = cantidad;
            this.totalPrecioComprado = totalPrecio;
            this.mostrarModalCompraExitosa = true;
            soldado.cantidadAComprar = 0;
            this.isLoading = false;  // Termina la pantalla de carga
          }, error => {
            console.error('Error al actualizar el saldo de la alianza', error);
            this.isLoading = false;  // Termina la pantalla de carga en caso de error
          });
        }, error => {
          alert('Hubo un error durante la compra.');
          this.isLoading = false;  // Termina la pantalla de carga en caso de error
        });
      } else {
        alert('La alianza no tiene suficientes Silver Coins para esta compra.');
      }
    } else {
      alert('Por favor ingresa una cantidad válida.');
    }
  }
  

  isNumberKey(event: KeyboardEvent) {
    const charCode = (event.which) ? event.which : event.keyCode;
    // Permite números del 0 al 9 y la tecla Backspace
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      event.preventDefault(); // Evita la entrada de caracteres no numéricos
    }
  }
  
 
  setCurrentSection(section: string): void {
    this.currentSection = section;
  }
  
  cerrarModal() {
    this.mostrarModalCompraExitosa = false;
  }
  goBack() {
    window.history.back();
  }
  goToAlliances() {
    this.router.navigate(['/alliances']);
  }
  goToCuartel() {
    this.router.navigate(['/cuartel']);
  }
  checkIfHasPortLand() {
    this.landsService.getUserLandsByUserId(this.user.id).subscribe(lands => {
      const landDetailsObservables = lands.map((land: any) =>
        this.landsService.getLandById(land.id) // Accede al ID correctamente
      );
  
      // Usar forkJoin para esperar todas las respuestas
      forkJoin(landDetailsObservables).subscribe(landsDetails => {
        this.hasPortLand = landsDetails.some(landDetail => landDetail.type === 'Port');
      });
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
