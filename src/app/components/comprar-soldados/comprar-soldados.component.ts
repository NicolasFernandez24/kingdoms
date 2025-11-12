import { Component, OnInit } from '@angular/core';
import { SoldadosService } from '../../services/soldados-service.service';
import { UserSoldadosService } from '../../services/user-soldados-service.service';
import { UserServiceService } from '../../services/user-service.service';
import { ResourcesService } from '../../services/resources.service';
import { Router } from '@angular/router';
import { LandsService } from '../../services/lands-service.service';
import { forkJoin } from 'rxjs';
import { TokenService } from '../../services/token.service';
import { TranslateService } from '@ngx-translate/core';
import { TournamentService } from '../../services/tournament.service';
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
  selector: 'app-comprar-soldados',
  templateUrl: './comprar-soldados.component.html',
  styleUrls: ['./comprar-soldados.component.css']
})
export class ComprarSoldadosComponent implements OnInit {
  userId: number=0;
  availableSoldados: Soldado[] = []; // Usar la interfaz
  user: any = {};
  mostrarModalCompraExitosa: boolean = false;
  tipoSoldadoComprado: string = '';
  cantidadComprada: number = 0;
  totalPrecioComprado: number = 0;
  hasPortLand: boolean = false;
  isLoading: boolean = false; // Estado de carga
  tournaments: any[] = [];
  isTournamentAvailable: boolean = false;
  currentSection: string = 'cuartel';
  constructor(
    private soldadosService: SoldadosService,
    private userSoldadosService: UserSoldadosService,
    private userService:UserServiceService,
    private resourseService:ResourcesService,
    private router: Router,
    private landsService: LandsService,
    private tokenService:TokenService,
    private tournamentService: TournamentService,
    private translate: TranslateService,
  ) {  translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.loadUser()
    this.userId = Number(localStorage.getItem('user_id'));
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
  loadUser() {
    this.userId = Number(localStorage.getItem('user_id')); 
    if (this.userId) {
      this.userService.getUserById(+this.userId).subscribe(user => {
        this.user = user;
        this.checkIfHasPortLand();
    
        this.loadUserResources()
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
 loadUserResources() {
  this.resourseService.getAllResources().subscribe((allResources: Resource[]) => {
    this.resourseService.getResourcesByUser(this.userId).subscribe((userResources: Resource[]) => {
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
  loadAvailableSoldados() {
    this.soldadosService.getAllSoldados().subscribe(soldados => {
      this.availableSoldados = soldados.map(soldado => ({
        ...soldado,
        imagen: `assets/images/${soldado.tipo}.gif`,
        cantidadAComprar: 0
      }));
    });
  }
  isNumberKey(event: KeyboardEvent) {
    const charCode = (event.which) ? event.which : event.keyCode;
    // Permite números del 0 al 9 y la tecla Backspace
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      event.preventDefault(); // Evita la entrada de caracteres no numéricos
    }
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }

  comprarSoldado(soldado: Soldado) {
    const cantidad = soldado.cantidadAComprar;
    const totalPrecio = cantidad * soldado.precio;
  
    if (cantidad > 0) {
      if (this.user.balance_silver >= totalPrecio) {
        this.isLoading = true; // Inicia el estado de carga

        this.userSoldadosService.addUserSoldado({
          user_id: this.userId,
          soldado_id: soldado.id,
          cantidad
        }).subscribe(response => {
          this.user.balance_silver -= totalPrecio;
  
          const updatedUser = {
            ...this.user,
            password: '',
            balance_silver: this.user.balance_silver
          };
  
          this.userService.updateUser(this.userId, updatedUser).subscribe(updateResponse => {
            console.log('Saldo de usuario actualizado', updateResponse);
  
            this.tipoSoldadoComprado = soldado.tipo;
            this.cantidadComprada = cantidad;
            this.totalPrecioComprado = totalPrecio;
            this.mostrarModalCompraExitosa = true;

            soldado.cantidadAComprar = 0;
            this.isLoading = false; // Termina el estado de carga
          }, error => {
            console.error('Error al actualizar el saldo del usuario', error);
            this.isLoading = false; // Termina el estado de carga si hay error
          });
        }, error => {
          console.error('Error al comprar el soldado', error);
          this.isLoading = false; // Termina el estado de carga si hay error
        });
      } else {
        alert('No tienes suficientes Silver Coins para esta compra.');
      }
    } else {
      alert('Por favor ingresa una cantidad válida.');
    }
  }
  goToCuartel(): void {
    this.router.navigate(['/cuartel']);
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
