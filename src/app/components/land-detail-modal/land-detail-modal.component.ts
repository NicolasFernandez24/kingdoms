import { Component, Inject, OnInit, Input } from '@angular/core';
import { GameSettingsService } from '../../services/game-settings.service';
import { LandsService } from '../../services/lands-service.service';
import { UserServiceService } from '../../services/user-service.service';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ConquestService } from '../../services/conquest.service';
import { StructuresService } from '../../services/structure.service';// Asegúrate de importar tu servicio de estructuras
import { MinesService } from '../../services/mines-service.service';
import { Time } from '@angular/common';
import { UserStructureService } from '../../services/user-structure.service';
import { Router } from '@angular/router';
import { ResourcesService } from '../../services/resources.service';
import { ActiveConquestService } from '../../services/active-conquest.service';
import { map } from 'rxjs/operators';
import { forkJoin, Observable } from 'rxjs';
import { of } from 'rxjs';
import { UserEditDialogComponent } from '../user-edit-dialog/user-edit-dialog.component';
import { LandResourceService } from '../../services/land-resource.service';
import { AllianceService } from '../../services/alliance-service.service';
import { switchMap, catchError } from 'rxjs/operators';
import { TranslateService } from '@ngx-translate/core';
import { UpgradeService } from '../../services/upgrade-service.service';
interface LandResource {
  id: number;
  land_id: number;
  resource_id: number;
  view_probability: string; // o number si prefieres
  // Agrega otras propiedades según sea necesario
}
// Define la interfaz Resource si es necesario
interface Resource {
  resource_id: number;
  name: string;
  image: string;
  // Otras propiedades
}
@Component({
  selector: 'app-land-detail-modal',
  templateUrl: './land-detail-modal.component.html',
  styleUrls: ['./land-detail-modal.component.css']
})
export class LandDetailModalComponent implements OnInit {
  @Input() land: any;
  silverPerCycle: number = 0;
  timePerCycle: number = 0;
  price: number = 0;
  goldSettings: number = 0;
  user: any = {};
  silverDia:number=0;
  conquestTime: number = 0;
  conquestProgress: number = 0;
  conquestInProgress: boolean = false;
  conquestInterval: any = null;
  paymentMethod: string = 'silver';
  showSuccessMessage: boolean = false;
  showErrorMessage: boolean = false;
  errorMessage: string = '';
  succesMessage:string='';
  canConquer: boolean = false;
  upgradeStartTime: number = 0;
  showClaimResourceButton: boolean = false;
resourceImage:string='';
loading: boolean = true; 
reclaimedResources: {resource_id:number, name: string, image: string }[] = [];
levels: any[] = [];
    structure: any = null;
    upgradeAvailable: boolean = false;
    upgradeProgress: number = 0;
   
    upgradeInProgress: boolean = false;
    upgradeInterval: any = null;
    nextLevelUpgrade: any = null;
    isLandConquered: boolean = false; 
    resources: any[] = [];
    landType: string = ''; // Inicializa o asigna el tipo de land aquí
    viewProbabilities: { [key: number]: string } = {};
    spriteImages: { [key: string]: string[] } = {
      Common: ['assets/sprites/Common_frame1.png', 'assets/sprites/Common_frame2.png'], // Agrega más imágenes según sea necesario
      Rare: ['assets/sprites/Rare_frame1.png', 'assets/sprites/Rare_frame2.png'],
      Epic: ['assets/sprites/Epic_frame1.png', 'assets/sprites/Epic_frame2.png'],
      Legendary: ['assets/sprites/Legendary_frame1.png', 'assets/sprites/Legendary_frame2.png'],
    };
  constructor(
    private gameSettingsService: GameSettingsService,
    private landsService: LandsService,
    private userService: UserServiceService,
    private structureService: StructuresService, // Asegúrate de importar tu servicio de estructuras
    private dialogRef: MatDialogRef<LandDetailModalComponent>,
    private conquestService: ConquestService,
    private userStructure:UserStructureService,
    private mines:MinesService,
    private router:Router,
    private resourceService:ResourcesService,
    private activeConquestService: ActiveConquestService,
    private landResourceService:LandResourceService,
    private allianceService:AllianceService,
    private translate: TranslateService,
    public upgradeService: UpgradeService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.land = data.land;
    translate.setDefaultLang('en');
  }

  ngOnInit(): void {
    const level = this.land.level;
    const zone = this.land.zone;
    if (this.land.Type === 'gratis') {
      this.paymentMethod = 'gratis';
    }
    if (this.land.type === 'Mine') {
      this.loadResourcesForLand();
    }
  
    // Obtener configuraciones en paralelo usando forkJoin
    this.gameSettingsService.getAllSettings().pipe(
      map((settings: any[]) => ({  // Agregar el tipo explícito para settings
        silverPerCycle: +settings.find((s: any) => s.setting_name === `silver nivel ${level} zona ${zone}`)?.setting_value || 0,
        timePerCycle: +settings.find((s: any) => s.setting_name === `tiempo nivel ${level} zona ${zone}`)?.setting_value || 0,
        price: +settings.find((s: any) => s.setting_name === `precio silver nivel ${level} zona ${zone}`)?.setting_value || 0,
        goldSettings: +settings.find((s: any) => s.setting_name === `precio gold nivel ${level} zona ${zone}`)?.setting_value || 0,
        conquestTime: +settings.find((s: any) => s.setting_name === `conquista nivel ${level} zona ${zone}`)?.setting_value || 0,
        silverDia: +settings.find((s: any) => s.setting_name === `silver dia nivel ${level} zona ${zone}`)?.setting_value || 0,
        priceRecompra: +settings.find((s: any) => s.setting_name === `precio silver nivel ${level} zona ${zone} recompra`)?.setting_value || 0,
        goldSettingsRecompra: +settings.find((s: any) => s.setting_name === `precio gold nivel ${level} zona ${zone} recompra`)?.setting_value || 0,
      }))
    ).subscribe(async config => {
      // Asignar configuraciones iniciales
      this.silverPerCycle = config.silverPerCycle;
      this.timePerCycle = config.timePerCycle;
      this.price = config.price;
      this.goldSettings = config.goldSettings;
      this.conquestTime = config.conquestTime;
      this.silverDia = config.silverDia;
  
      this.getUser(); // Obtener detalles del usuario
  
      // Validar si el usuario puede conquistar tierras en zonas especiales
      this.checkConquestRequirements();
  
      // Si el tipo es Mine, verificar land_recompra para posibles ajustes de precio
      if (this.land.type === 'Mine') {
        const recompra = await this.checkLandRecompra(); // Nueva función para verificar 'land_recompra'
        
        if (recompra) {
          // Actualizar precios con configuraciones de "recompra"
          this.price = config.priceRecompra || this.price;
          this.goldSettings = config.goldSettingsRecompra || this.goldSettings;
        }
      }
    });
  
    if (this.land.type === 'Structure') {
      this.loadStructureDetails().then(() => {
        this.checkUpgradeProgress();
      });
    }
  
    this.checkPendingResource();
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  
  
  private async checkLandRecompra(): Promise<boolean> {
    const userId = localStorage.getItem('user_id');
    if (!userId) return false;
  
    const response = await this.mines.checkLandRecompra(+userId, this.land.id).toPromise();
    console.log(response)
    return response?.hasRecompra=== true;
  }
  checkConquestRequirements(): void {
    const specialZones = ['cyberpunk', 'zombies', 'vikingos', 'egipcios'];
    
    if (specialZones.includes(this.land.zone)) {
      this.allianceService.getAllianceByUserId(this.user.id).subscribe(alliance => {
        if (!alliance) {
          this.showErrorMessage = true;
          this.errorMessage = 'No perteneces a una alianza.';
          this.canConquer = false; // No se puede conquistar
        } else {
          this.allianceService.getAllianceMembers(alliance.id).subscribe(members => {
            if (members.length < 10) {
              this.showErrorMessage = true;
              this.errorMessage = 'Necesitas pertenecer a una alianza con al menos 10 miembros para conquistar tierras en esta zona.';
              this.canConquer = false; // No se puede conquistar
            } else {
              this.canConquer = true; // Cumple con los requisitos
            }
          });
        }
      });
    } else {
      this.canConquer = true; // Si no es una zona especial, se puede conquistar
    }
  }
  
  
  loadResourcesForLand(): void {
    this.landResourceService.getLandResourcesByLandId(this.land.id).subscribe(
      (landResources) => {
        // Ahora que tenemos los recursos de la tierra, buscamos los detalles
        const resourceIds = landResources.map((lr: any) => lr.resource_id);
        this.resourceService.getAllResources().subscribe(
          (resources) => {
            this.resources = resources.filter((r: any) => resourceIds.includes(r.id));
            landResources.forEach((lr: LandResource) => {
              this.viewProbabilities[lr.resource_id] = lr.view_probability;
            });
            this.loading  = false; // Fin de la carga
          },
          err => {
            console.error('Error al cargar los recursos', err);
            this.loading  = false; // Fin de la carga con error
          }
        );
      },
      err => {
        console.error('Error al cargar los recursos de la tierra', err);
        this.loading = false; // Fin de la carga con error
      }
    );
  }
  loadLandDetails(landId: number, userId: number): void {
    this.landsService.getUserLandsByUserId(userId).subscribe((landDetails: any) => {
      const userLand = landDetails.find((land: any) => land.id === landId);
      console.log(userLand)
      if (userLand) {
        this.land.inteligencia = userLand.inteligencia;
        this.land.durabilidad = userLand.durabilidad;
        this.land.durabilidad_descuento = userLand.durabilidad_descuento;
        this.land.desgasteActual =  this.land.durabilidad -  this.land.durabilidad_descuento;
        this.loading = false;
        

      } else {
        console.error('No se encontró la tierra específica para el usuario.');
        this.loading = false;
      }
    }, error => {
      console.error('Error al obtener los detalles de las tierras del usuario:', error);
      this.loading = false;
    });
  }
  getAnimationClass(type: string) {
    switch (type) {
      case 'Rare':
        return 'animateRare';
      case 'Epic':
        return 'animateEpic';
      case 'Legendary':
        return 'animateLegendary';
      default:
        return '';
    }
  }
  
  getDurabilityStyle(): { color: string; label: string; frameSrc: string; animation: string } {
    const durability = this.land.durabilidad;
    const minDurability = this.land.durabilidad_minima;
    const maxDurability = this.land.durabilidad_maxima;
    const range = maxDurability - minDurability;
    const commonMax = minDurability + range * 0.25;
    const rareMax = minDurability + range * 0.50;
    const epicMax = minDurability + range * 0.75;
  
    let frameSrc = '';
    let animation = '';
    const isSmallScreen = window.innerWidth <= 600;
  
    if (durability <= commonMax) {
        frameSrc = 'assets/durabilidad/Common.png';
        animation = ''; // Sin animación para común
        return { color: 'green', label: 'Common', frameSrc, animation };
    } else if (durability <= rareMax) {
        frameSrc = 'assets/durabilidad/Rare.png';
        animation = isSmallScreen ? 'animateRare-sm' : 'animateRare-lg';
        return { color: 'blue', label: 'Rare', frameSrc, animation };
    } else if (durability <= epicMax) {
        frameSrc = 'assets/durabilidad/Epic.png';
        animation = isSmallScreen ? 'animateEpic-sm' : 'animateEpic-lg';
        return { color: 'purple', label: 'Epic', frameSrc, animation };
    } else if (durability <= maxDurability) {
        frameSrc = 'assets/durabilidad/Legendary.png';
        animation = isSmallScreen ? 'animateLegendary-sm' : 'animateLegendary-lg';
        return { color: 'orange', label: 'Legendary', frameSrc, animation };
    } else {
        frameSrc = 'assets/durabilidad/Unknown.png';
        animation = ''; // Sin animación para desconocido
        return { color: 'gray', label: 'Desconocida', frameSrc, animation };
    }
  }
  


// Método para obtener el color en función de la rareza
getDurabilityColor(label: string): string {
    switch (label) {
        case 'Common':
            return 'green';
        case 'Rare':
            return 'blue';
        case 'Epic':
            return 'purple';
        case 'Legendary':
            return 'orange';
        default:
            return 'gray';
    }
}

  
  checkPendingResource() {
    const userId = localStorage.getItem('user_id');
    
    if (userId && this.land) {
      this.mines.checkUserHasPendingResource(+userId, this.land.id).subscribe(response => {
        // Aquí verificamos el campo "canClaim" que proviene del backend
        if (response.canClaim) { // Asegúrate que la respuesta tiene el campo canClaim
          this.showClaimResourceButton = true; // Variable para mostrar el botón
        } else {
          this.showClaimResourceButton = false;
        }
        
      }, error => {
       
        console.error('Error al verificar los recursos pendientes', error);
      });
    }
  }
  
  claimResource() {
    this.loading = true;
    const userId = localStorage.getItem('user_id');

    if (!userId || !this.land) {
        this.loading = false;
        this.errorMessage = 'Error: Datos faltantes para realizar la solicitud.';
        return;
    }

    this.mines.claimMineResource(+userId, this.land.id).subscribe(
        response => {
            this.loading = false;

            if (response?.resources && response.resources.length > 0) {
                this.reclaimedResources = response.resources;
                this.succesMessage = `Recursos reclamados: ${this.reclaimedResources.length}`;
                this.showSuccessMessage = true;
                this.errorMessage = ''; // Limpiar errores previos
            } else {
                this.errorMessage = response.message || 'Error al reclamar los recursos.';
                this.showErrorMessage = true;
                setTimeout(() => this.showErrorMessage = false, 3000);
            }
        },
        error => {
            this.loading = false;
            console.log(error)
            this.errorMessage = 'Ocurrió un error en la solicitud.';
            this.showErrorMessage = true;
            setTimeout(() => this.showErrorMessage = false, 3000);
        }
    );
}



  
  
  
  
  checkUpgradeProgress() {
    if (this.upgradeInProgress) {
      if (!this.nextLevelUpgrade) {
        console.error('nextLevelUpgrade no está definido');
        return;
      }
 
      const upgradeTimeInMs = this.structure.upgrade_time  * 60 * 1000;
      const currentTime = new Date().getTime();
      const elapsedTime = currentTime - (this.upgradeStartTime || currentTime);
      const timeRemaining = Math.max(upgradeTimeInMs - elapsedTime, 0);
  
      if (elapsedTime >= upgradeTimeInMs) {
        this.completeUpgrade();
      } else {
        this.upgradeProgress = (elapsedTime / upgradeTimeInMs) * 100;
        this.resumeUpgrade(timeRemaining);
      }
    }
  }
  resumeUpgrade(timeRemaining: number) {
    if (!this.structure) {
      console.error('Estructura no está definida.');
      return;
    }
    this.upgradeInProgress = true;

    const upgradeTimeInMs = this.structure.upgrade_time * 60 * 1000;
  
    this.upgradeInterval = setInterval(() => {
      timeRemaining -= 1000;
      this.upgradeProgress = ((upgradeTimeInMs - timeRemaining) / upgradeTimeInMs) * 100;
  
      if (timeRemaining <= 0) {
        clearInterval(this.upgradeInterval);
        this.completeUpgrade();
      }
    }, 1000);
    
  }
  
  
  
  
  getUser() {
    const userId = localStorage.getItem('user_id');
    if (userId) {
      this.userService.getUserById(+userId).subscribe(user => {
        this.user = user;
        if (this.user && this.user.id) {
          this.loadLandDetails(this.land.id,this.user.id);
          this.checkLevelAndZone();
          this.checkConquestRequirements();
        } else {
          console.error('ID de usuario no definido');
          this.loading = false; // Asegúrate de cambiar loading a false si no se encuentra usuario
        }
      }, error => {
        console.error('Error al obtener el usuario:', error);
        this.loading = false; // Cambiar a false en caso de error
      });
    } else {
      console.error('ID de usuario no encontrado en localStorage');
      this.loading = false; // Cambiar a false si no se encuentra el ID
    }
    
  }
  

  async loadStructureDetails() {
    this.clearStructureDetails();
    const userId = localStorage.getItem('user_id');
    if (userId) {
        try {
            const response = await this.landsService.checkUserHasLand(+userId, this.land.id).toPromise();
            if (response.exists) {
              console.log(userId)
              console.log(this.upgradeService.isUpgradeInProgress())
                // Cargar los detalles de la estructura de usuario
                this.structure = await this.userStructure.getUserStructureByLandId(this.land.id, +userId).toPromise();
                
                // Verificar si hay una mejora disponible basándonos en el nivel de user_structure
                this.checkUpgradeAvailability();

                // Guardar y cargar el estado de mejora desde el localStorage
                const savedUpgradeState = JSON.parse(localStorage.getItem('upgradeState') || '{}');
                if (savedUpgradeState && savedUpgradeState.landId === this.land.id && savedUpgradeState.inProgress) {
                    this.upgradeInProgress = savedUpgradeState.inProgress;
                    this.upgradeProgress = savedUpgradeState.progress || 0;
                    this.nextLevelUpgrade = savedUpgradeState.nextLevelUpgrade;
                    this.upgradeStartTime = new Date(savedUpgradeState.startTime).getTime();

                    const remainingTime = savedUpgradeState.remainingTime;
                    if (remainingTime) {
                        this.resumeUpgrade(remainingTime);
                    }
                }

                // Cargar el tipo de estructura basado en structure_id
                if (this.structure) {
                    const structureInfo: any = await this.structureService.getStructureById(this.structure.structure_id).toPromise();
                    if (structureInfo) {
                        this.structure.type = structureInfo.type;
                    }

                    // Verificar si current_level está presente
                    if (!this.structure.current_level && this.structure.current_level !== 0) {
                        console.error('current_level no está definido en la estructura.');
                        this.loading = false;
                    }

                    // Obtener los niveles de la estructura
                    this.structureService.getStructureUpgrades(this.structure.structure_id).subscribe(levels => {
                        this.levels = levels;
                        this.loading = false;
                    }, error => {
                        console.error('Error al cargar los niveles de la estructura:', error);
                        this.loading = false;
                    });
                }

                this.loading = false;
            } else {
                this.structure = null;
                this.upgradeAvailable = false;
                this.loading = false;
            }
        } catch (error) {
            console.error('Error al cargar los detalles de la estructura:', error);
            this.loading = false;
        }
    }
}

  
  
  
  clearStructureDetails() {
    this.structure = null;
    this.upgradeAvailable = false;
    this.upgradeProgress = 0;
    this.upgradeInProgress = false;
    this.nextLevelUpgrade = null;
  }
  saveUpgradeState(timeRemaining: number) {
    localStorage.setItem('upgradeState', JSON.stringify({
      landId: this.land.id,  // ID del terreno asociado
      structureId: this.structure.structure_id, // ID de la estructura
      inProgress: this.upgradeInProgress,  // Indica si la mejora está en progreso
      progress: this.upgradeProgress,  // Progreso actual de la mejora
      nextLevelUpgrade: this.nextLevelUpgrade,  // Detalles de la siguiente mejora
      startTime: new Date().toISOString(),  // Hora de inicio de la mejora
      remainingTime: timeRemaining,  // Tiempo restante en milisegundos
      userId: this.user.id  // ID del usuario
    }));
  }
  
  checkUpgradeAvailability() {
    if (this.structure && this.structure.current_level) {
      this.structureService.getStructureUpgrades(this.structure.structure_id).subscribe((upgrades: any[]) => {
        const nextUpgrade = upgrades.find((upgrade: any) => upgrade.level === this.structure.current_level + 1);
        if (nextUpgrade) {
          this.upgradeAvailable = true;
          this.nextLevelUpgrade = nextUpgrade;
        } else {
          this.upgradeAvailable = false;
        }
      });
    }
  }

  startUpgrade() {
    this.loading = true;
    if (!this.upgradeAvailable || this.upgradeInProgress) return;

    const balanceSilver = parseFloat(this.user.balance_silver);
    const upgradeCost = parseFloat(this.structure.upgrade_cost);

    if (balanceSilver < upgradeCost) {
      this.loading = false;
        this.errorMessage = 'No tienes suficiente silver coin.';
        this.showErrorMessage = true;
        setTimeout(() => (this.showErrorMessage = false), 3000);
       
        return;
    }

    // Deduce el costo localmente
    this.user.balance_silver = balanceSilver - upgradeCost;
    this.upgradeInProgress = true;
    this.upgradeProgress = 0;
    this.upgradeStartTime = new Date().getTime();
    this.user.password = '';


    // Actualiza el usuario y configura el estado de la mejora en una sola secuencia
    this.userService
        .updateUser(this.user.id, this.user)
        .pipe(
            switchMap(() =>
                this.landsService.getUserLandsByUserId(this.user.id)
            ),
            switchMap((lands) => {
                const structureLand = lands.find(
                    (land) => land.type === 'Structure'
                );
                if (!structureLand) {
                  this.loading = false;
                    throw new Error(
                      
                        'No se encontró una land asociada a la estructura.'
                    );
                }
                return this.structureService.getStructureByLandId(
                    structureLand.id
                );
            }),
            catchError((error) => {
              this.loading = false;
                console.error(
                    'Error al obtener la estructura asociada:',
                    error
                );
                this.upgradeInProgress = false;
                this.upgradeService.completeUpgrade();
                this.errorMessage =
                    'Error al iniciar la mejora. Intenta de nuevo.';
                this.showErrorMessage = true;
                setTimeout(() => (this.showErrorMessage = false), 3000);
                return of(null); // Devuelve un observable vacío para evitar la interrupción
            })
        )
        .subscribe((structure) => {
            if (!structure) return;

            // Configurar el tiempo de mejora con posibles beneficios
            let upgradeTimeInMs = this.structure.upgrade_time * 60 * 1000;
            if (
                structure.type === 'universidad' &&
                structure.benefit
            ) {
                const benefitReduction = 1 - structure.benefit;
                upgradeTimeInMs *= benefitReduction;
            }

            // Guardar el estado y reanudar la mejora
            this.saveUpgradeState(upgradeTimeInMs);
            this.resumeUpgrade(upgradeTimeInMs);

            this.upgradeService.startUpgrade(); // Actualiza el estado global inmediatamente
            this.loading = false;
            // Recargar la página tras iniciar la mejora
            window.location.reload();
        });
}


  completeUpgrade() {
    if (!this.structure) {
      console.error('Estructura no está definida.');
      return;
    }
    if (!this.structure.current_level && this.structure.current_level !== 0) {
      console.error('current_level no está definido o es null.');
      return;
    }
  
    // Almacena temporalmente la estructura antes de iniciar cualquier llamada asíncrona
    const currentStructure = { ...this.structure };  // Clona el objeto para evitar cambios no deseados
   
    // Obtener las mejoras de la estructura asociada
    this.structureService.getStructureUpgrades(this.structure.structure_id).subscribe((upgrades: any[]) => {
    
      const nextUpgrade = upgrades.find(upgrade => upgrade.level === currentStructure.current_level + 1);
     
      if (nextUpgrade) {
        console.log(currentStructure)
        this.userStructure.getUserStructuresByStructureId(currentStructure.structure_id,currentStructure.user_id).subscribe(userStructure => {
          if (userStructure) {
console.log(userStructure)
            userStructure.current_level = nextUpgrade.level;
            userStructure.upgrade_cost = nextUpgrade.cost;
            userStructure.upgrade_time = nextUpgrade.time;
            userStructure.benefit=nextUpgrade.benefit_increase
            userStructure.cost = currentStructure.upgrade_cost;
            console.log(userStructure)
            this.userStructure.updateUserStructure(userStructure.id, userStructure).subscribe(() => {
              this.upgradeInProgress = false;
              this.upgradeAvailable = false;
              this.upgradeService.completeUpgrade();
              this.loadStructureDetails(); // Recargar los detalles de la estructura
              this.showSuccessMessage = true;
              setTimeout(() => this.showSuccessMessage = false, 3000);
              localStorage.removeItem('upgradeState');
            }, error => {
              console.error('Error al actualizar User Structure:', error);
            });
          } else {
            console.error('No se encontró la estructura del usuario.');
          }
        }, error => {
          console.error('Error al obtener User Structure:', error);
        });
      } else {
        console.error('No se encontró la siguiente mejora.');
      }
    }, error => {
      console.error('Error al obtener las mejoras de la estructura:', error);
    });
  
    this.clearStructureDetails(); // Asegúrate de que este método no limpie prematuramente los datos
  }
  
  
  
// Método para verificar si el usuario puede conquistar
checkLevelAndZone() {
  if (this.user && this.user.id && this.land && this.land.id) {
      // Mostrar indicador de carga mientras se realiza la verificación
      this.loading = true;

      // Verificar el nivel más alto completado en la zona actual
      this.landsService.getHighestCompletedLevelByZone(this.user.id, this.land.zone).subscribe(highestCompletedLevel => {
          if (this.land.level > highestCompletedLevel + 1) {
              // El usuario intenta conquistar un nivel superior al permitido en esta zona
              this.errorMessage = 'Debes completar el nivel anterior en esta zona antes de avanzar a este nivel.';
              this.showErrorMessage = true;
              this.canConquer = false;
              setTimeout(() => this.showErrorMessage = false, 3000);
              this.loading = false;
              return;
          }

          // Verificar si el usuario ha completado las zonas anteriores
          this.checkPreviousZonesCompletion().subscribe((hasCompletedPreviousZones: boolean) => {
              if (!hasCompletedPreviousZones) {
                  // Si no ha completado las zonas anteriores
                  this.errorMessage = 'Debes completar todas las tierras de las zonas anteriores antes de avanzar a esta zona.';
                  this.showErrorMessage = true;
                  this.canConquer = false;
                  setTimeout(() => this.showErrorMessage = false, 3000);
                  this.loading = false;
                  return;
              }

              // Si las verificaciones pasan, permitir la conquista
              this.canConquer = true;
              this.checkConquestStatus();  // Método para manejar el estado de conquista
              this.loading = false;
          }, error => {
              console.error('Error al verificar las zonas anteriores completadas:', error);
              this.loading = false;
          });

      }, error => {
          console.error('Error al obtener el nivel más alto completado:', error);
          this.loading = false;
      });
  } else {
      console.error('ID de usuario o tierra no definido');
      this.loading = false;
  }
}

// Verificar si el usuario ha completado todas las zonas anteriores
checkPreviousZonesCompletion(): Observable<boolean> {
  let requiredZones: string[] = [];

  // Definir las zonas requeridas según la zona actual
  switch (this.land.zone) {
      case 'toxic':
          requiredZones = ['rockie valley'];
          break;
      case 'inferno':
          requiredZones = ['rockie valley', 'toxic'];
          break;
      case 'ocean':
          requiredZones = ['rockie valley', 'toxic', 'inferno'];
          break;
      default:
          // Si está en 'rockie valley', no es necesario verificar zonas anteriores
          return of(true);
  }

  // Verificar si el usuario ha completado todas las tierras en las zonas requeridas
  const zoneCompletionChecks: Observable<boolean>[] = requiredZones.map(zone =>
      forkJoin({
          highestCompletedLevel: this.landsService.getHighestCompletedLevelByZone(this.user.id, zone),
          landsInZone: this.landsService.getLandsByZone(zone) // Traemos todas las tierras en la zona
      }).pipe(
          map(({ highestCompletedLevel, landsInZone }) => {
              // Verificar si el nivel más alto completado es igual al nivel más alto disponible en esa zona
              const highestLevelInZone = Math.max(...landsInZone.map(land => land.level));
              return highestCompletedLevel === highestLevelInZone; // Si completó el nivel más alto, se considera completada la zona
          })
      )
  );

  // Unir todos los resultados de las verificaciones con forkJoin
  return forkJoin(zoneCompletionChecks).pipe(
      map(results => results.every(completed => completed)) // Si todas las zonas están completadas, devolver true
  );
}




  


  
  checkConquestStatus() { 

    if (this.user && this.user.id && this.land && this.land.id) {
      this.landsService.checkUserHasLand(this.user.id, this.land.id).subscribe(response => {
        this.isLandConquered = response.exists; // Actualizar estado de conquista
        
        if (this.isLandConquered) {
            // Si ya ha conquistado la tierra, no permitir más acciones
            this.canConquer = false; // Deshabilitar el botón
            this.loading = false;
            return;
        }

      this.conquestService.getConquestStatus(this.user.id, this.land.id).subscribe(status => {
     
        
        if (status && status.end_time && status.start_time) {
          const currentTime = new Date().getTime(); // UTC por defecto
  
          // Convertir los tiempos del backend a milisegundos
          const endTime = new Date(status.end_time.replace(' ', 'T') + 'Z').getTime(); // Convertir a UTC en ms
          const startTime = new Date(status.start_time.replace(' ', 'T') + 'Z').getTime(); // Convertir a UTC en ms
          
      
  
          const timeRemaining = endTime - currentTime;
          const totalDuration = endTime - startTime;
  
       
  
          if (totalDuration > 0) {
            if (timeRemaining > 0) {
              this.conquestInProgress = true;
              this.conquestProgress = (1 - timeRemaining / totalDuration) * 100;
              this.conquestProgress = Math.max(0, Math.min(100, this.conquestProgress));
              console.log("Progreso de conquista:", this.conquestProgress);
              this.resumeConquest(timeRemaining);
              this.loading = false;
            } else {
              this.completeConquest();
              this.loading = false;
            }
          } else {
            console.error('Duración total inválida', status);
            this.loading = false;
          }
        } else {
          console.error('Estado de conquista inválido', status);
          this.loading = false;
         
        }
      });
    });
    } else {
      console.error('ID de usuario o tierra no definido');
      this.loading = false;
    }
  }
   
  


  resumeConquest(timeRemaining: number) {
  
    const totalTime = this.conquestTime * 60 * 1000;

    
    this.conquestInterval = setInterval(() => {
      timeRemaining -= 1000;
      this.conquestProgress = ((totalTime - timeRemaining) / totalTime) * 100;
    
    
      if (this.conquestProgress >= 100) {
        clearInterval(this.conquestInterval);
        this.completeConquest();
      }
    }, 1000);
  }
  

  startConquest() {
    this.loading = true;
  
    if (!this.canConquer) {
      this.showError('No cumples con los requisitos para conquistar esta tierra.');
      return;
    }
  
    if (this.land.type === 'gratis') {
      this.proceedWithConquest();
      return;
    }
  
    const isBalanceSufficient = this.validateBalance();
    if (!isBalanceSufficient) return;
  
    this.checkConquestAndProceed();
  }
  
  // Muestra un mensaje de error y detiene el proceso
  showError(message: string) {
    this.errorMessage = message;
    this.showErrorMessage = true;
    this.loading = false;
    setTimeout(() => this.showErrorMessage = false, 3000);
  }
  
  // Valida el balance según el método de pago
  validateBalance() {
    if (this.paymentMethod === 'silver' && this.user.balance_silver < this.price) {
      this.showError('No tienes suficiente saldo en silver coin.');
      return false;
    } else if (this.paymentMethod === 'gold' && this.user.balance_royal_gold < this.goldSettings) {
      this.showError('No tienes suficiente saldo en royal gold.');
      return false;
    }
    return true;
  }
  
  // Verifica conquistas en progreso y si el usuario ya tiene la tierra
  checkConquestAndProceed() {
    forkJoin([
      this.conquestService.checkUserHasActiveConquest(this.user.id),
      this.landsService.checkUserHasLand(this.user.id, this.land.id)
    ]).subscribe(([activeConquest, hasLand]) => {
      if (activeConquest.exists) {
        this.showError('Ya tienes una conquista en progreso. Debes esperar a que termine para iniciar otra.');
      } else if (hasLand.exists) {
        this.showError('Ya has conquistado esta tierra.');
      } else {
        this.updateBalanceAndStartConquest();
      }
    });
  }
  
  // Actualiza el balance del usuario y procede con la conquista
  updateBalanceAndStartConquest() {
    if (this.paymentMethod !== 'gratis') {
      const amount = this.paymentMethod === 'silver' ? this.price : this.goldSettings;
      const balanceKey = this.paymentMethod === 'silver' ? 'balance_silver' : 'balance_royal_gold';
  
      this.user[balanceKey] -= amount;
      this.user.password = ''; // No enviar la contraseña
  
      this.userService.updateUser(this.user.id, this.user).subscribe(
        () => this.finalizeConquest(),
        () => this.showError('Error al actualizar el saldo del usuario.')
      );
    } else {
      this.finalizeConquest();
    }
  }
  
  // Crea los datos de conquista y realiza el proceso final
  finalizeConquest() {
    const conquestData = {
      userId: this.user.id,
      landId: this.land.id,
      paymentMethod: this.paymentMethod,
      endTime: new Date(Date.now() + this.conquestTime * 60 * 1000).toISOString()
    };
  
    localStorage.setItem('conquestData', JSON.stringify(conquestData));
    this.continueConquestProcess();
  }
  
  continueConquestProcess() {
    this.applyConquestBenefit().then(() => {
      this.conquestInProgress = true;
      this.conquestProgress = 0;
  
      const startTimeUTC = new Date().toISOString();
      const endTimeUTC = new Date(Date.now() + this.conquestTime * 60 * 1000).toISOString();
  
      this.loading = false;
  
      this.conquestService.startConquest(this.user.id, this.land.id, startTimeUTC, endTimeUTC, this.paymentMethod).subscribe(() => {
        this.resumeConquest(this.conquestTime * 60 * 1000);
        window.location.reload();
      });
    });
  }

  
proceedWithConquest() {
  // Verificar si el usuario ya tiene una conquista en progreso
  this.conquestService.checkUserHasActiveConquest(this.user.id).subscribe(response => {
    if (response.exists) {
      this.errorMessage = 'Ya tienes una conquista en progreso. Debes esperar a que termine para iniciar otra.';
      this.showErrorMessage = true;
      setTimeout(() => this.showErrorMessage = false, 3000);
      this.loading = false;
      return;
    }

    // Verificación de si el usuario ya ha conquistado la tierra
    this.landsService.checkUserHasLand(this.user.id, this.land.id).subscribe(response => {
      if (response.exists) {
        this.errorMessage = 'Ya has conquistado esta tierra.';
        this.showErrorMessage = true;
        setTimeout(() => this.showErrorMessage = false, 3000);
        this.loading = false;
        return;
      }

      // Descontar el saldo antes de continuar con la conquista
      if (this.land.type !== 'gratis') {
        if (this.paymentMethod === 'silver') {
          if (this.user.balance_silver >= this.price) {
            this.user.balance_silver -= this.price;
          } else {
            this.errorMessage = 'No tienes suficiente saldo en silver coin.';
            this.showErrorMessage = true;
            setTimeout(() => this.showErrorMessage = false, 3000);
            this.loading = false;
            return;
          }
        } else if (this.paymentMethod === 'gold') {
          if (this.user.balance_royal_gold >= this.goldSettings) {
            this.user.balance_royal_gold -= this.goldSettings;
          } else {
            this.errorMessage = 'No tienes suficiente saldo en royal gold.';
            this.showErrorMessage = true;
            setTimeout(() => this.showErrorMessage = false, 3000);
            this.loading = false;
            return;
          }
        } else {
          this.errorMessage = 'Método de pago no válido.';
          this.showErrorMessage = true;
          setTimeout(() => this.showErrorMessage = false, 3000);
          this.loading = false;
          return;
        }

        // Actualizar el usuario en el backend con el saldo actualizado
        this.user.password = ''; // Asegúrate de no enviar la contraseña
        this.userService.updateUser(this.user.id, this.user).subscribe(
          () => {
            const conquestData = {
              userId: this.user.id,
              landId: this.land.id,
              paymentMethod: this.paymentMethod,
              endTime: new Date(new Date().getTime() + this.conquestTime * 60 * 1000).toISOString()
            };
            localStorage.setItem('conquestData', JSON.stringify(conquestData));
          
            this.continueConquestProcess();
          },
          (error) => {
            this.errorMessage = 'Error al actualizar el saldo del usuario.';
            this.showErrorMessage = true;
            setTimeout(() => this.showErrorMessage = false, 3000);
            this.loading = false;
            return;
          }
        );
      } else {
        const conquestData = {
          userId: this.user.id,
          landId: this.land.id,
          paymentMethod: "gratis",
          endTime: new Date(new Date().getTime() + this.conquestTime * 60 * 1000).toISOString()
        };
        localStorage.setItem('conquestData', JSON.stringify(conquestData));
        this.paymentMethod='gratis'
        this.continueConquestProcess();
      }
    });
  });
}








  

applyConquestBenefit() {
  return new Promise<void>((resolve) => {
    this.landsService.getUserLandsByUserId(this.user.id).subscribe(
      lands => {
        const structureLands = lands.filter(land => land.type === 'Structure');
        if (structureLands.length > 0) {
          let benefitApplied = false;
  
          structureLands.forEach((structureLand, index) => {
            this.structureService.getStructureByLandId(structureLand.id).subscribe(structure => {
              if (structure.type === 'constructor') {
                this.conquestTime *= (1 - structure.benefit);
                benefitApplied = true;
                console.log(`Tiempo de conquista reducido por el beneficio del constructor: ${this.conquestTime}`);
              }
  
              if (index === structureLands.length - 1) {
                resolve();
              }
            });
          });
  
          if (!benefitApplied) {
            resolve();
          }
        } else {
          resolve();
        }
      },
      error => {
        if (error.status === 404) {
          console.warn('No se encontraron tierras para el usuario. Continuando sin aplicar beneficios.');
          resolve(); // Resolver la promesa incluso si no se encuentran tierras
        } else {
          console.error('Error al obtener tierras del usuario:', error);
          resolve(); // Resolver la promesa incluso si ocurre otro tipo de error
        }
      }
    );
  });
}



  

completeConquest() {
  // Verificar si el usuario ya tiene la tierra
  this.landsService.checkUserHasLand(this.user.id, this.land.id).subscribe(response => {
      if (response.exists) {
          this.errorMessage = 'Ya has conquistado esta tierra.';
          this.showErrorMessage = true;
          setTimeout(() => this.showErrorMessage = false, 3000);
          return;
      }

      // Actualizar el usuario en el backend
      this.user.password = ''; // Asegúrate de no enviar la contraseña
     
          // Crear la relación del usuario con la tierra conquistada
          this.landsService.createUserLand({
              user_id: this.user.id,
              land_id: this.land.id,
              payment_method: this.paymentMethod
          }).subscribe(() => {
              // Verificar si la tierra tiene una estructura
              this.structureService.getStructureByLandId(this.land.id).subscribe({
                  next: (structure) => {
                      if (structure) {
                          // Si tiene una estructura, crear registro en `user_structures` con nivel 1
                          this.userStructure.createUserStructure({
                              user_id: this.user.id,
                              structure_id: structure.id,
                              level: 1,
                              upgrade_cost: structure.upgrade_cost,
                              upgrade_time: structure.upgrade_time,
                              benefit: structure.benefit
                          }).subscribe(() => {
                              // Marcar la conquista como completa
                              this.completeConquestProcess();
                          });
                      } else {
                          // Si no hay estructura, proceder a completar la conquista
                          this.completeConquestProcess();
                      }
                  },
                  error: (err) => {
                      if (err.status === 404) {
                          console.log('No se encontró estructura, completando la conquista.');
                          // Si no hay estructura, proceder a completar la conquista
                          this.completeConquestProcess();
                      } else {
                          this.errorMessage = 'Error al verificar la estructura.';
                          this.showErrorMessage = true;
                          setTimeout(() => this.showErrorMessage = false, 3000);
                          this.conquestInProgress = false;
                      }
                  }
              });
          });
      
  });
}

// Método separado para completar la conquista
completeConquestProcess() {
  this.conquestService.completeConquest(this.user.id, this.land.id).subscribe(() => {
      this.showSuccessMessage = true;
      this.conquestInProgress = false;
      setTimeout(() => this.showSuccessMessage = false, 3000);
      window.location.reload(); // Recargar la página
      this.dialogRef.close({ refresh: true });
  }, error => {
      this.errorMessage = 'Error al completar la conquista.';
      this.showErrorMessage = true;
      setTimeout(() => this.showErrorMessage = false, 3000);
  });
}

closeModalres() {
  this.showSuccessMessage = false;
  window.location.reload();
}


  closeModal() {
    if (this.conquestInterval) {
      clearInterval(this.conquestInterval);
    }
    this.dialogRef.close();
  }
}
