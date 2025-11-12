import { Component, OnInit } from '@angular/core';
import { UserSoldadosService } from '../../services/user-soldados-service.service';
import { SoldadosService } from '../../services/soldados-service.service';
import { UserServiceService } from '../../services/user-service.service';
import { ResourcesService } from '../../services/resources.service';
import { TecnologiaCombateService } from '../../services/tecnologia-combate.service';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { LandsService } from '../../services/lands-service.service';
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

interface Soldado {
  id: number;
  tipo: string;
  vida: number;
  fuerza: number;
  precio: string;
  imagen:string;
  tieneTecnologiaFuerza:boolean;
tieneTecnologiaVida:boolean;
}

interface NivelTecnologia {
  level: number;
  beneficio: string;
  precio: string;
}

interface TecnologiaCombate {
  id: number;
  nombre: string;
  precio: string;
  niveles: NivelTecnologia[];
  precioNivel1?: string;
  beneficioNivel1?: string;
  nivelActual?: number;
  beneficioNivelActual?: string; // Nueva propiedad
  precioNivelActual?:string;
}
export interface BeneficioTecnologia {
  ataque: number;
  vida: number;
}

@Component({
  selector: 'app-cuartel',
  templateUrl: './cuartel.component.html',
  styleUrls: ['./cuartel.component.css']
})
export class CuartelComponent implements OnInit {
  userId: number = 0;
  userSoldados: any[] = [];
  soldadosData: any[] = [];
  hasSoldiers: boolean = false;
  user: any = {};
  tecnologiasCombate: TecnologiaCombate[] = [];
  tecnologiasUsuario: any[] = [];
  isModalOpen: boolean = false;
  selectedTecnologia: TecnologiaCombate | null = null;
  nextLevel: NivelTecnologia | null = null;
  currentLevel: NivelTecnologia | null = null;
  isLoading = false; 
  mensajeExito = ''; // Variable para almacenar el mensaje de éxito
mostrarExito = false; // Variable para controlar la visibilidad del cartel
isMaxLevel=false;
hasPortLand: boolean = false;
allSoldados: Soldado[] = []; 
tournaments: any[] = [];
isTournamentAvailable: boolean = false;
currentSection: string = 'cuartel';
  constructor(
    private userSoldadosService: UserSoldadosService,
    private soldadosService: SoldadosService,
    private userService: UserServiceService,
    private resourseService: ResourcesService,
    private tecnologiaCombateService: TecnologiaCombateService,
    private router: Router,
    private dialog: MatDialog,
    private landsService: LandsService,
    private tokenService:TokenService,
    private tournamentService: TournamentService,
    private translate: TranslateService,
  ) {  translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.loadUser();
    this.userId = Number(localStorage.getItem('user_id'));
    if (this.userId) {
      this.loadAllSoldados() 
      this.loadTecnologiasUsuario();
    }
    this.loadTecnologiasCombate();
    this.loadTournaments()
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  setCurrentSection(section: string): void {
    this.currentSection = section;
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

  usuarioPoseeTecnologia(tecnologia: any): boolean {
    return this.tecnologiasUsuario.some(tecn => tecn.tecnologia_combate_id === tecnologia.id);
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
  loadAllSoldados() {
    this.soldadosService.getAllSoldados().subscribe((soldados: Soldado[]) => {
      this.allSoldados = soldados; // Guardar todos los soldados disponibles
      this.loadUserSoldados(); // Cargar soldados del usuario
    });
  }
  
  loadUserSoldados() {
    this.userSoldadosService.getUserSoldados(this.userId).subscribe(userSoldados => {
      this.userSoldados = userSoldados; // Guardar los soldados del usuario
      this.populateSoldadosData(); // Llenar soldadosData con información relevante
    });
  }
  
  populateSoldadosData() {
    // Reiniciar el array soldadosData
    this.soldadosData = [];
  
    // Crear un Set para búsqueda rápida de IDs de soldados del usuario
    const userSoldadoIds = new Set(this.userSoldados.map(userSoldado => userSoldado.soldado_id));
  
    this.allSoldados.forEach(soldado => {
      const userSoldado = this.userSoldados.find(us => us.soldado_id === soldado.id);
      if (userSoldado) {
        // Si el usuario tiene este soldado, lo agregamos con su cantidad
        this.getBeneficioTecnologia(soldado.tipo).subscribe((beneficios: BeneficioTecnologia) => {
          const ataqueMejorado = Number(soldado.fuerza) + Number(beneficios.ataque);
          const vidaMejorada = Number(soldado.vida) + Number(beneficios.vida);
  
          // Establecer propiedades para verificar tecnologías
          const tieneTecnologiaFuerza = Number(beneficios.ataque) > 0;
          const tieneTecnologiaVida = Number(beneficios.vida) > 0;
  
          // Añadir todos los datos, incluyendo los beneficios de la tecnología, a soldadosData
          this.soldadosData.push({
            tipo: soldado.tipo,
            fuerza: ataqueMejorado,
            vida: vidaMejorada,
            cantidad: userSoldado.cantidad,
            imagen: `assets/images/${soldado.tipo}.gif`,
            tieneTecnologiaFuerza: tieneTecnologiaFuerza,
            tieneTecnologiaVida: tieneTecnologiaVida
          });
  
          // Ordenar soldadosData después de agregar todos los soldados
          this.sortSoldados();
        });
      } else {
        // Si el usuario no tiene el soldado, lo agregamos con cantidad 0
        this.soldadosData.push({
          tipo: soldado.tipo,
          fuerza: soldado.fuerza, // Valor original
          vida: soldado.vida, // Valor original
          cantidad: 0, // Sin cantidad ya que el usuario no lo tiene
          imagen: `assets/images/${soldado.tipo}.gif`,
          tieneTecnologiaFuerza: false,
          tieneTecnologiaVida: false
        });
      }
    });
  }
  
  sortSoldados() {
    const order = ['Mago', 'Guerrero', 'Arquero'];
    this.soldadosData.sort((a, b) => {
      return order.indexOf(a.tipo) - order.indexOf(b.tipo);
    });
  }
  
  
  
  
  
  getBeneficioTecnologia(tipoSoldado: string): Observable<BeneficioTecnologia> {
    return this.tecnologiaCombateService.getTecnologiaBeneficio(this.userId, tipoSoldado).pipe(
      catchError(err => {
        console.error('Error al obtener el beneficio de tecnología:', err);
        return of({ ataque: 0, vida: 0 }); // Devuelve 0 en caso de error
      })
    );
  }
  
  
  

  loadTecnologiasCombate() {
    this.tecnologiaCombateService.getAllTecnologias().subscribe((tecnologias: TecnologiaCombate[]) => {
      this.tecnologiasCombate = tecnologias.map(tecnologia => {
        const tecnologiaUsuario = this.tecnologiasUsuario.find(tecn => tecn.tecnologia_combate_id === tecnologia.id);
        let precioNivel1 = 'Sin precio';
        let beneficioNivel1 = 'Sin beneficio';
        let nivelActual = 0;
        let beneficioNivelActual = 'Sin beneficio'; // Beneficio actual si el usuario posee la tecnología
        let precioNivelActual = 'Sin precio'; // Precio del siguiente nivel
    
        if (tecnologiaUsuario) {
          // Si el usuario tiene la tecnología, obtener el nivel actual y el precio del siguiente nivel
          nivelActual = tecnologiaUsuario.level;
          const nivelActualObj = tecnologia.niveles.find(nivel => nivel.level === nivelActual);
          if (nivelActualObj) {
            beneficioNivelActual = nivelActualObj.beneficio;
            precioNivelActual = nivelActualObj.precio;
          }
  
        
        } else {
          // Si el usuario no tiene la tecnología, mostrar nivel 1
          const nivel1 = tecnologia.niveles.find(nivel => nivel.level === 1);
          if (nivel1) {
            precioNivel1 = nivel1.precio;
            beneficioNivel1 = nivel1.beneficio;
          }
        }
    
        return {
          ...tecnologia,
          precioNivel1,
          beneficioNivel1,
          nivelActual,
          beneficioNivelActual, // Beneficio del nivel actual
          precioNivelActual // Precio del siguiente nivel
        };
      });
    });
  }
  
  
  

  loadTecnologiasUsuario() {
    this.tecnologiaCombateService.getTecnologiasByUserId(this.userId).subscribe(tecnologias => {
      this.tecnologiasUsuario = tecnologias;
    });
  }

  comprarTecnologia(tecnologia: any): void {
    const userIdString = localStorage.getItem('user_id');
    const userId = userIdString ? +userIdString : null;
  
    if (userId === null) {
      alert('Usuario no encontrado.');
      return;
    }
  
    const balanceSilver = parseFloat(this.user.balance_silver);
    const precioTecnologia = parseFloat(tecnologia.precioNivel1);
  
    if (balanceSilver < precioTecnologia) {
      alert('No tienes suficientes Silver Coins para comprar esta tecnología.');
      return;
    }
  
    // Mostrar pantalla de carga
    this.isLoading = true;
  
    const tecnologiaUser = {
      user_id: userId,
      tecnologia_combate_id: tecnologia.id,
      beneficio: tecnologia.beneficioNivel1,
      level: 1,
      precio: precioTecnologia
    };
  
    this.user.balance_silver = (balanceSilver - precioTecnologia).toFixed(2);
  
    const updatedUser = {
      ...this.user,
      password: '',
      balance_silver: parseFloat(this.user.balance_silver)
    };
  
    this.userService.updateUser(userId, updatedUser).subscribe(
      updateResponse => {
        console.log('Saldo de usuario actualizado', updateResponse);
  
        this.tecnologiaCombateService.createTecnologiaUser(tecnologiaUser).subscribe(
          response => {
            console.log('Tecnología comprada con éxito', response);
            
            // Ocultar pantalla de carga
            this.isLoading = false;
  
            // Mostrar mensaje de éxito
            this.mostrarMensajeExito(`Has comprado la tecnología ${tecnologia.nombre}`);
            window.location.reload(); // Recargar la página
          },
          error => {
            console.error('Error al comprar la tecnología', error);
            this.isLoading = false; // Ocultar pantalla de carga
          }
        );
      },
      error => {
        console.error('Error al actualizar el saldo del usuario', error);
        this.isLoading = false; // Ocultar pantalla de carga
      }
    );
  }
  
  goToHome(): void {
    this.router.navigate(['/home']);
  }
  // Función para mostrar mensaje de éxito
  mostrarMensajeExito(mensaje: string): void {
    this.mensajeExito = mensaje;
    this.mostrarExito = true;
  
    // Ocultar el mensaje automáticamente después de 3 segundos
    setTimeout(() => {
      this.mostrarExito = false;
    }, 3000);
  }
  openMejoraModal(tecnologia: TecnologiaCombate) {
    const tecnologiaUsuario = this.tecnologiasUsuario.find(tecn => tecn.tecnologia_combate_id === tecnologia.id);

    if (tecnologiaUsuario) {
        this.currentLevel = {
            level: tecnologiaUsuario.level,
            beneficio: tecnologiaUsuario.beneficio,
            precio: tecnologiaUsuario.precio
        };

        this.nextLevel = tecnologia.niveles?.find(nivel => nivel.level === (this.currentLevel?.level ?? 0) + 1) || null;

        this.selectedTecnologia = tecnologia;
        this.isMaxLevel = !this.nextLevel; // Verificar si no hay próximo nivel
        this.isModalOpen = true; // Abrir el modal
    }
}

  closeModal() {
    this.isModalOpen = false; // Cerrar el modal
  }

  mejorarTecnologia(tecnologia: any, nuevoNivel: any) {
    const costoMejora = tecnologia.precio;
  
    if (parseFloat(this.user.balance_silver) < parseFloat(costoMejora)) {
      alert('No tienes suficientes Silver Coins para mejorar esta tecnología.');
      return;
    }
  
    // Mostrar pantalla de carga
    this.isLoading = true;
  
    this.user.balance_silver = (parseFloat(this.user.balance_silver) - parseFloat(costoMejora)).toFixed(2);
  
    const tecnologiaUser = {
      user_id: this.userId,
      tecnologia_combate_id: tecnologia.id,
      level: nuevoNivel.level,
      beneficio: nuevoNivel.beneficio,
      precio: costoMejora
    };
  
    const updatedUser = {
      ...this.user,
      password: '',
      balance_silver: parseFloat(this.user.balance_silver)
    };
  
    this.userService.updateUser(this.userId, updatedUser).subscribe(
      updateResponse => {
        console.log('Saldo de usuario actualizado', updateResponse);
  
        this.tecnologiaCombateService.updateTecnologiaUser(tecnologiaUser).subscribe(
          response => {
            console.log('Tecnología mejorada con éxito', response);
            
            // Ocultar pantalla de carga
            this.isLoading = false;
  
            // Mostrar mensaje de éxito
            this.mostrarMensajeExito(`Has mejorado la tecnología ${tecnologia.nombre} al nivel ${nuevoNivel.level}`);
            window.location.reload(); // Recargar la página
          },
          error => {
            console.error('Error al mejorar la tecnología', error);
            this.isLoading = false; // Ocultar pantalla de carga
          }
        );
      },
      error => {
        console.error('Error al actualizar el saldo del usuario', error);
        this.isLoading = false; // Ocultar pantalla de carga
      }
    );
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
  goToComprarSoldados() { this.router.navigate(['/comprar-soldados']); } 
}

