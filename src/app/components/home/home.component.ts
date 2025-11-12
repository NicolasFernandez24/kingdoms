import { Component } from '@angular/core';
import { UserServiceService } from '../../services/user-service.service';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { LandDetailModalComponent } from '../land-detail-modal/land-detail-modal.component';
import { LandsService } from '../../services/lands-service.service';  // Asegúrate de importar tu servicio de lands
import { TranslateService } from '@ngx-translate/core';
import { PageButtonService } from '../../services/page-button.service';
import { ResourcesService } from '../../services/resources.service';
import { TokenService } from '../../services/token.service';
import { GameSettingsService } from '../../services/game-settings.service';
import { ConquestService } from '../../services/conquest.service';
import { StructuresService } from '../../services/structure.service';
import { UserStructureService } from '../../services/user-structure.service';
import { TechnologiesService } from '../../services/technologies.service';
import { AllianceService } from '../../services/alliance-service.service';
import { NotificationService } from '../../services/notificacion-service.service';
import { TournamentService } from '../../services/tournament.service';

import { switchMap, catchError } from 'rxjs/operators';
import { Observable, Observer, forkJoin, of } from 'rxjs';

interface PageButton {
  button_name: string;
  is_enabled: number;
}
interface Resource {
  id: number;
  name: string;
  image: string;
  quantity: number;
}
interface Land {
  id: number;
  zone: string;
  level: number;
  inteligencia: number;
}
interface Structure {
  type: string;
  benefit: number;
}
@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  loaderVisible: boolean = false;  // Para mostrar/ocultar el loader
  loaderMessage: string = '';       // Mensaje del loader
  successMessage: string = '';      // Mensaje de éxito
  showSuccessDialogVisible: boolean = false; // Para mostrar/ocultar el diálogo de éxito
  showErrorDialogVisible: boolean = false;
  selectedZone: string = 'Rockie Valley'; // Zona por defecto
  user: any = {};
  zones: string[] = ['Rockie Valley', 'Toxic', 'Inferno', 'Ocean' ];
  vipZones: string[] = ['Cyberpunk', 'Zombies', 'Vikingos', 'Egipcios'];
  isDropdownOpen: boolean = false;
  selectedLand: any = null; 
  hasPortLand: boolean = false;
  userId:number=0;
  isResourcesEnabled: boolean = false;
isAlliancesEnabled: boolean = false;
conquestTime: number = 10; // Define el tiempo de conquista en minutos o ajusta según lo necesario
conquestInterval: any = null; // Para manejar el intervalo del temporizador de conquista
conquestProgress: number = 0; // Para mostrar el progreso de la conquista
showSuccessMessage: boolean = false; // Mostrar mensaje de éxito al completar la conquista
showErrorMessage: boolean = false; // Mostrar mensaje de error si algo sale mal
errorMessage: string = ''; // Almacenar el mensaje de error
isCalculatingIncome = false; 
notificationMessage: string | null = null;
structureBonusPercentage: number | null = 0; // Para el bonus por estructura
techBonusPercentage: number | null = 0; // Para el bonus por tecnología
allianceDeductionPercentage: number | null = 0; 
tournaments: any[] = [];
currentSection: string = 'home';
  isTournamentAvailable: boolean = false;
  progress = 0;
  landsLoaded: boolean = true;
  constructor(
    private userService: UserServiceService, 
    private router: Router, 
    private dialog: MatDialog,
    private landsService: LandsService,
    private pageButtonService:PageButtonService,
    private resourseService:ResourcesService,
    private tokenService:TokenService,
    private translate: TranslateService,
    private game:GameSettingsService,
    private conquestService:ConquestService,
    private structureService: StructuresService,
    private userStructureService: UserStructureService,
    private technologiesService:TechnologiesService,
    private allianceService:AllianceService,
    private notificationService: NotificationService,
    private tournamentService: TournamentService
  ) {   document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-info')) {
      this.isDropdownOpen = false;
    }
  });
  translate.setDefaultLang('en');
}


  ngOnInit(): void {
    this.loadLands();
    this.loadUser();
    this.fetchPageButtons();
    this.calculateDailyIncome(); 
    this.checkForActiveConquestsAndStartInterval();
    this.loadTournaments();

  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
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
  loadLands() {
    // Simula una carga de lands (podrías reemplazarlo con la llamada real a un servicio)
    setTimeout(() => {
      this.landsLoaded = false; // Cambia a true cuando las lands se hayan cargado
    }, 5000); // Simulación de carga (5 segundos)
  }
  checkIfTournamentAvailable(): void {
    this.isTournamentAvailable = this.tournaments.some(tournament => tournament.status === 'open');
  }

  goToTournament(): void {
    // Redirigir al componente de torneos
    // Aquí puedes usar router.navigate si deseas navegar programáticamente
    this.router.navigate(['/tournament']);
  }
  ngOnDestroy(): void {
    // Limpiar el intervalo cuando el componente se destruye
    if (this.conquestInterval) {
      clearInterval(this.conquestInterval);
    }
  }
  fetchPageButtons() {
    this.pageButtonService.getAllButtons().subscribe((buttons: PageButton[]) => {
      this.isResourcesEnabled = buttons.find((button: PageButton) => button.button_name === 'recursos')?.is_enabled === 1;
      this.isAlliancesEnabled = buttons.find((button: PageButton) => button.button_name === 'alianza')?.is_enabled === 1;
    });
  }
  goToCuartel() {
    this.router.navigate(['/cuartel']);
  }
  async calculateDailyIncome() {
    this.isCalculatingIncome = true;
    let attempts = 0; // Contador de intentos
    const maxAttempts = 100; // Límite de intentos

    while (attempts < maxAttempts) {
        try {
            attempts++; // Incrementar el contador de intentos

            const userLands = await this.landsService.getUserLandsByUserId(this.userId).toPromise();

            if (!userLands || userLands.length === 0) {
                this.user.dailyIncome = 0;
                this.isCalculatingIncome = false;
                return; // Salir de la función
            }

            // Agrupar tierras
            const landGroups = userLands.reduce((acc: { [key: string]: Land[] }, land: Land) => {
                const key = `${land.zone}-${land.level}`;
                acc[key] = acc[key] || [];
                acc[key].push(land);
                return acc;
            }, {});

            // Inicializar variables para contribución de la alianza y tecnologías
            let techBenefit = 0;
            let userAlliance = null;

            // Obtener contribución de la alianza y tecnologías en paralelo
            try {
                userAlliance = await this.allianceService.getAllianceByUserId(this.userId).toPromise();

                if (userAlliance) {
                    const allianceTechnologies = await this.technologiesService.getAllianceTechnologies(userAlliance.id).toPromise();
                    const inteligenciaTech = allianceTechnologies.find((tech: any) => tech.name === 'comercio');
                    techBenefit = inteligenciaTech ? parseFloat(inteligenciaTech.benefit) : 0;
                }
            } catch (error) {
                console.error('Error inesperado al obtener la alianza', error);
            }

            // Obtener estructuras del usuario
            const userStructures = await this.userStructureService.getUserStructuresByUserId(this.userId).toPromise();
            const ayuntamientoStructures = userStructures.filter((structure: { type: string }) => structure.type === 'ayuntamiento');

            // Calcular la bonificación total de las estructuras de "ayuntamiento"
            const totalAyuntamientoBenefit = ayuntamientoStructures.reduce((acc: number, structure: Structure) => {
                return acc + (structure.benefit || 0);
            }, 0);

            // Obtener todos los valores de ingreso de tierras en paralelo
            const zoneLevelKeys = Object.keys(landGroups);
            
            // Realizar llamadas a `getSettingByName` en paralelo y almacenar los resultados
            const gameValuePromises = zoneLevelKeys.map(async (group) => {
                const [zone, level] = group.split('-');

                // Realizar llamadas a los ajustes del juego en paralelo
                const [parsedGameValue, parsedInteligenciaBonusPerMinute] = await Promise.all([
                    this.game.getSettingByName(`silver dia nivel ${level} zona ${zone}`).toPromise(),
                    this.game.getSettingByName(`beneficio inteligencia zona ${zone}`).toPromise()
                ]).then(values => values.map(parseFloat));

                return { group, parsedGameValue, parsedInteligenciaBonusPerMinute };
            });

            // Esperar todas las promesas y procesar los resultados
            const gameValues = await Promise.all(gameValuePromises);

            // Calcular ingresos para cada grupo
            const incomePromises = gameValues.map(async ({ group, parsedGameValue, parsedInteligenciaBonusPerMinute }) => {
                const landsInGroup = landGroups[group];
                let totalIncome = 0;

                // Calcular ingreso para cada tierra en el grupo
                for (const land of landsInGroup) {
                    let landIncome = parsedGameValue;

                    // Aplicar bonificaciones
                    if (land.inteligencia === 1) {
                        landIncome += parsedGameValue * parsedInteligenciaBonusPerMinute;
                    }

                    if (techBenefit > 0) {
                        landIncome += landIncome * techBenefit;
                    }

                    // Aplicar beneficio total de estructuras de "ayuntamiento"
                    landIncome += landIncome * totalAyuntamientoBenefit; // Aplica el beneficio total de todos los "ayuntamientos"

                    totalIncome += landIncome;
                }

                return totalIncome;
            });

            // Esperar todos los ingresos y sumarlos
            const incomes = await Promise.all(incomePromises);
            const totalIncome = incomes.reduce((sum, income) => sum + (income || 0), 0);

            // Descontar el porcentaje del ingreso total basado en el aporte de la alianza, si existe
            const allianceDeduction = userAlliance ? totalIncome * (userAlliance.aporte || 0) : 0;
            this.user.dailyIncome = totalIncome - allianceDeduction; // Guardar el ingreso diario total después de la deducción

            // Almacenar porcentajes para la vista
            this.structureBonusPercentage = totalAyuntamientoBenefit * 100; // Guarda el porcentaje de bonificación
            this.techBonusPercentage = techBenefit * 100; // Guarda el porcentaje de bonificación
            this.allianceDeductionPercentage = (userAlliance?.aporte || 0) * 100; // Guarda el porcentaje de deducción si aplica
            this.isCalculatingIncome = false;
            return; // Salir si el cálculo fue exitoso

        }  catch (error: unknown) {
          console.error('Error inesperado al calcular el ingreso diario', error);

          // Comprobar si el error tiene una propiedad 'text'
          if (typeof error === 'object' && error !== null && 'text' in error) {
              const errorText = (error as { text: string }).text;

              // Verificar si el error es por demasiadas conexiones
              if (errorText.includes("exceeded the 'max_user_connections' resource")) {
                  console.log('Demasiadas conexiones, reintentando...');
                  await new Promise(resolve => setTimeout(resolve, 2000)); // Esperar 2 segundos antes de reintentar
                  continue; // Reintentar el cálculo sin incrementar el contador de intentos
              }

              // Verificar si el error es de JSON no válido
              if (errorText.includes("Unexpected token '<'")) {
                  console.log('Respuesta no válida recibida, reintentando...');
                  await new Promise(resolve => setTimeout(resolve, 2000)); // Esperar 2 segundos antes de reintentar
                  continue; // Reintentar el cálculo sin incrementar el contador de intentos
              }
          }

          // Incrementar el contador de intentos solo si el error no es manejable
          attempts++;
      }
  }

    // Si se excede el número máximo de intentos, manejarlo aquí
    if (attempts >= maxAttempts) {
        console.error('Se alcanzó el número máximo de intentos para calcular el ingreso diario.');
        this.isCalculatingIncome = false;
    }
}





openInNewTab(url: string): void {
  window.open(url, '_blank');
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

// Función para redirigir a la página del Torneo (si está disponible)

setCurrentSection(section: string): void {
  this.currentSection = section;
}


  setZone(zone: string) {
    this.selectedZone = zone;
  }
  goToAlliances() {
    this.router.navigate(['/alliances']);
  }

  loadUser() {
    this.userId = Number(localStorage.getItem('user_id')); 
    if (this.userId) {
        this.userService.getUserById(this.userId).subscribe(user => {
            this.user = user;
            this.checkIfHasPortLand();
            this.loadUserResources();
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
          image: `assets/${resource.image}`, // Asegúrate de que la ruta sea correcta
          quantity: userResource ? userResource.quantity : 0
        };
      });
    });
  });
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
  
    

  nextZone() {
    const currentIndex = this.zones.indexOf(this.selectedZone);
    const nextIndex = (currentIndex + 1) % this.zones.length;
    this.selectedZone = this.zones[nextIndex];
  }

  previousZone() {
    const currentIndex = this.zones.indexOf(this.selectedZone);
    const prevIndex = (currentIndex - 1 + this.zones.length) % this.zones.length;
    this.selectedZone = this.zones[prevIndex];
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }


  logout() {
    localStorage.removeItem('user_id');
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }

  viewUserDetails() {
    this.router.navigate(['/user-details']);
  }

  editUser() {
    this.router.navigate(['/user-edit']);
  }
  goBack() {
    window.history.back();
  }
  openLandDetailModal(land: any) {
    const dialogRef = this.dialog.open(LandDetailModalComponent, {
      width: '400px',
    
      data: { 
        land, // Esto incluye la inteligencia
        intelligence: land.intelligence // Asegúrate de que 'intelligence' sea parte del objeto 'land'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.refresh) {
        this.loadUser(); 
      }
    });
  }
 
  checkForActiveConquestsAndStartInterval() {
    const conquestData = localStorage.getItem('conquestData');
    
    if (!conquestData) {
      console.log("No hay datos de conquista activos.");
      return;
    }
  
    try {
      const conquest = JSON.parse(conquestData);
      const currentTime = new Date();
      const conquestEndTime = new Date(conquest.endTime);
  
      // Si la conquista ya terminó, completar de inmediato
      if (currentTime >= conquestEndTime) {
        this.completeConquest(conquest.userId, conquest.landId, conquest.paymentMethod);
        localStorage.removeItem('conquestData'); // Eliminar datos tras completar
        return;
      }
  
      // Si la conquista aún no ha terminado, calcular el tiempo restante y programar el chequeo
      const timeRemaining = conquestEndTime.getTime() - currentTime.getTime();
      this.scheduleConquestCheck(timeRemaining);
  
    } catch (error) {
      console.error("Error al procesar los datos de la conquista:", error);
      localStorage.removeItem('conquestData'); // Remover datos si hay un error en el parseo
    }
  }
  
  // Programa un chequeo en el tiempo exacto en que debe terminar la conquista
  scheduleConquestCheck(timeRemaining: number) {
    // Detener cualquier chequeo previo para evitar duplicados
    this.stopConquestInterval();
  
    // Crear un `setTimeout` que se activa al finalizar la conquista
    this.conquestInterval = setTimeout(() => {
      const conquestData = localStorage.getItem('conquestData');
  
      if (conquestData) {
        const conquest = JSON.parse(conquestData);
        this.completeConquest(conquest.userId, conquest.landId, conquest.paymentMethod);
        localStorage.removeItem('conquestData');
      }
  
      this.stopConquestInterval(); // Asegura detener el intervalo
  
    }, timeRemaining); // Configura el `setTimeout` con el tiempo restante
  }
  
  // Método para detener el chequeo si es necesario
  stopConquestInterval() {
    if (this.conquestInterval) {
      clearTimeout(this.conquestInterval);
      this.conquestInterval = null; // Restablece el intervalo
    }
  }
  

  completeConquest(userId: number, landId: number, paymentMethod: string) {
    this.showLoader('Procesando la conquista...');
    
    this.landsService.checkUserHasLand(userId, landId).pipe(
        switchMap(response => {
            if (response.exists) {
                console.log('El usuario ya ha conquistado esta tierra.');
                this.stopConquestInterval();
                this.hideLoader();
                return of(); // Salimos si ya está conquistada.
            }
            // Si no existe, obtenemos el usuario y creamos la tierra en paralelo
            return forkJoin({
                user: this.userService.getUserById(userId),
                landCreation: this.landsService.createUserLand({ 
                    user_id: userId, 
                    land_id: landId, 
                    payment_method: paymentMethod 
                })
            });
        }),
        switchMap(({ user, landCreation }) => {
            user.password = '';
            const updateUser$ = this.userService.updateUser(userId, user);
            const structure$ = this.structureService.getStructureByLandId(landId).pipe(
                switchMap(structure => structure
                    ? this.userStructureService.createUserStructure({
                          user_id: userId,
                          structure_id: structure.id,
                          level: 1,
                          upgrade_cost: structure.upgrade_cost,
                          upgrade_time: structure.upgrade_time,
                          benefit: structure.benefit
                      })
                    : of(null) // Devuelve un observable vacío si no hay estructura
                )
            );

            return forkJoin([updateUser$, structure$]).pipe(
                switchMap(() => this.completeConquestProcess(userId, landId, landCreation)),
                catchError(err => {
                    if (err.status === 404) {
                        console.log('No se encontró estructura, completando la conquista.');
                        return this.completeConquestProcess(userId, landId, landCreation);
                    } else {
                        throw err;
                    }
                })
            );
        }),
        catchError(error => {
            console.error('Error durante el proceso de conquista:', error);
            this.hideLoader();
            this.showErrorDialog('Ocurrió un error inesperado. Intenta de nuevo más tarde.');
            return of();
        })
    ).subscribe();
}

completeConquestProcess(userId: number, landId: number, userLandResponse: any) {
    return new Observable<void>((observer) => {
        this.conquestService.completeConquest(userId, landId).subscribe(() => {
            this.handleConquestSuccess(userLandResponse,landId);
            observer.next();
            observer.complete();
        }, error => {
            if (error.status === 404) {
                this.handleConquestSuccess(userLandResponse,landId); // Mostramos éxito como si se completara
                observer.next();
                observer.complete();
            } else {
                console.error('Error al completar la conquista:', error);
                this.hideLoader();
                this.showErrorDialog('Error inesperado al completar la conquista.');
                observer.error(error);
            }
        });
    });
}

handleConquestSuccess(userLandResponse: any,landId:number) {
    console.log('Conquista completada exitosamente.');
    localStorage.removeItem('conquestData');
    this.stopConquestInterval();
    this.hideLoader();

    // Construir el mensaje de éxito
    const { intelligence, type: landType, durability } = userLandResponse;
    let message = '¡Conquista completada!';

    if (intelligence === 1) message += ' La tierra posee civilización avanzada.';
    if (landType === 'Mine') {
        message += ` Mina con durabilidad ${durability}. ${this.getDurabilityMessage(durability,landId)}`;
    }
    this.showSuccessDialog(message);
    setTimeout(() => window.location.reload(), 2000); // Recarga la página tras mostrar el mensaje.
}

  // Método para obtener el mensaje de durabilidad basado en el rango
  getDurabilityMessage(durability: number, landId: number): void {
    this.landsService.getLandById(landId).subscribe((land: any) => {
      const durabilityMin = land.durabilidad_minima;
      const durabilityMax = land.durabilidad_maxima;
      const durabilityRange = (durabilityMax - durabilityMin) / 4;
    
      let message = '';
  
      if (durability >= durabilityMin && durability < durabilityMin + durabilityRange) {
        message = 'La mina es de tipo Común (verde).';
      } else if (durability >= durabilityMin + durabilityRange && durability < durabilityMin + 2 * durabilityRange) {
        message = 'La mina es de tipo Rara (azul).';
      } else if (durability >= durabilityMin + 2 * durabilityRange && durability < durabilityMin + 3 * durabilityRange) {
        message = 'La mina es de tipo Épica (morado).';
      } else if (durability >= durabilityMin + 3 * durabilityRange && durability <= durabilityMax) {
        message = 'La mina es de tipo Legendaria (dorado).';
      } else {
        message = 'Durabilidad fuera de los rangos esperados.';
      }
  
      console.log(message);
    }, error => {
      console.error("Error al obtener la tierra:", error);
    });
  }
  
  // Método para mostrar el loader
  showLoader(message: string) {
    this.loaderVisible = true; // Suponiendo que tienes una variable para controlar la visibilidad del loader
    this.loaderMessage = message; // Mensaje para mostrar en el loader
  }
  
  // Método para ocultar el loader
  hideLoader() {
    this.loaderVisible = false; // Ocultar el loader
  }
  
  // Método para mostrar el diálogo de éxito
  showSuccessDialog(message: string) {
    const conquestData = localStorage.getItem('conquestData');
    const loggedUserId = Number(localStorage.getItem('user_id')); // Obtener el user_id del usuario actual
    
    if (conquestData) {
      try {
        const conquest = JSON.parse(conquestData);
        
        // Verificar si el user_id en conquestData coincide con el user_id del usuario actual
        if (conquest.userId === loggedUserId ) {
    this.successMessage = message; // Suponiendo que tienes una variable para el mensaje de éxito
    this.showSuccessDialogVisible = true; // Controla la visibilidad del diálogo de éxito
  }
  } catch (error) {
    console.error("Error al procesar los datos de conquista:", error);
  }
}
}
  // Método para mostrar el diálogo de error
  showErrorDialog(message: string) {
    const conquestData = localStorage.getItem('conquestData');
    const loggedUserId = Number(localStorage.getItem('user_id')); // Obtener el user_id del usuario actual
    
    if (conquestData) {
      try {
        const conquest = JSON.parse(conquestData);
        
        // Verificar si el user_id en conquestData coincide con el user_id del usuario actual
        if (conquest.userId === loggedUserId ) {
    this.errorMessage = message; // Suponiendo que tienes una variable para el mensaje de error
    this.showErrorDialogVisible = true; // Controla la visibilidad del diálogo de error
  }
} catch (error) {
  console.error("Error al procesar los datos de conquista:", error);
}
}
}
  
  // Método para cerrar el diálogo de éxito o error y recargar la página
  closeDialog() {
    this.showSuccessDialogVisible = false; // Ocultar el diálogo de éxito
    this.showErrorDialogVisible = false; // Ocultar el diálogo de error
    window.location.reload(); // Recargar la página
  }
  
  
  closeNotification() {
    this.notificationMessage = null;
  }
  
  // Nuevo método para comprar una land
  
}
