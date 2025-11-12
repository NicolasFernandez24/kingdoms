import { Component, Input, OnChanges, SimpleChanges, Output, EventEmitter, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { LandsService } from '../../services/lands-service.service';
import { MinesService } from '../../services/mines-service.service';
import { StructuresService } from '../../services/structure.service';
import { GameSettingsService } from '../../services/game-settings.service';
import { forkJoin, Observable, interval, Subscription } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { FondoZonaService } from '../../services/fondo-zona.service';

export interface Land {
  id: number;
  name: string;
  zone: string;
  level: number;
  type: string;
  resource_type?: string;
  image?: string;
  image_comprada?: string;
  isConquering?: boolean;
  conquestStartTime?: string;
  conquestDuration?: number;
}

export interface PurchasedLand extends Land {
  isPurchased?: boolean;
  hasPendingResource?: boolean;
  isUpgrading?: boolean;  // Agregar esta línea
  upgradeStartTime?: string;  // Agregar esta línea
  upgradeDuration?: number;  // Agregar esta línea
}

@Component({
  selector: 'app-view-land',
  templateUrl: './land-view.component.html',
  styleUrls: ['./land-view.component.css']
})
export class ViewLandComponent implements OnChanges, OnDestroy {
  @Input() zone: string = '';
  userId: number | null = null;
  @Output() landClick = new EventEmitter<PurchasedLand>();
  lands: PurchasedLand[] = [];
  groupedLands: { [level: number]: PurchasedLand[] } = {};
  estructuraimg: string = '';
  fondoZonaImage: string='';
  defaultFondoImage = 'assets/default-image.jpg'; // Fondo predeterminado
  private structureCache: { [landId: number]: any } = {};
  private conquestUpdateInterval: Subscription | null = null; // Subscripción para controlar la actualización
  isLoading = false;
  constructor(
    private landsService: LandsService,
    private structuresService: StructuresService,
    private mines: MinesService,
    private gameSettingsService: GameSettingsService,
    private cdr: ChangeDetectorRef,
    private fondoZonaService:FondoZonaService
  ) {}
  ngOnInit(): void {
   
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['zone'] && this.zone) {
      this.loadLands();
      this.startConquestUpdateInterval(); // Comenzar el intervalo
      this.verifyZona();
    }
  }

  ngOnDestroy(): void {
    if (this.conquestUpdateInterval) {
      this.conquestUpdateInterval.unsubscribe(); // Detener la actualización cuando el componente se destruya
    }
  }

  getLevels(): number[] {
    return Object.keys(this.groupedLands).map(Number).sort((a, b) => a - b);
  }
  verifyZona(): void {
    // Verifica el valor de la zona antes de transformarlo
    const lowerCaseZone = this.zone.toLowerCase(); // Convierte la zona a minúsculas
    console.log(lowerCaseZone); 
    this.fondoZonaService.getZonaByName(lowerCaseZone).subscribe(
      (response) => {
        if (response && response.imagen) {
          // Asigna la imagen de la zona con la ruta correcta
          this.fondoZonaImage = `assets/${response.imagen}`; // Cambiado para incluir la carpeta 'assets/'
        } else {
          this.fondoZonaImage = this.defaultFondoImage; // Asigna el fondo predeterminado
        }
      },
      (error) => {
        console.error('Error verificando la zona:', error);
        this.fondoZonaImage = this.defaultFondoImage; // Asigna el fondo predeterminado si hay error
      }
    );
  }
  
  

  loadLands() {
    this.isLoading = true; // Iniciar el indicador de carga
    this.userId = Number(localStorage.getItem('user_id'));
  
    if (!this.userId) return;
  
    this.landsService.getAllLands().pipe(
      switchMap((lands: Land[]) => {
        const searchZone = this.zone.trim().toLowerCase();
        this.lands = lands.filter((land: Land) => land.zone.trim().toLowerCase() === searchZone) as PurchasedLand[];
  
        const landChecks = this.lands.map(land =>
          forkJoin({
            isPurchased: this.landsService.checkUserHasLand(this.userId!, land.id).pipe(map(response => response.exists)),
            hasPendingResource: this.mines.checkUserHasPendingResource(this.userId!, land.id).pipe(map(response => response.canClaim)),
            conquestDuration: this.getConquestDuration(land)
          }).pipe(
            map(({ isPurchased, hasPendingResource, conquestDuration }) => {
              land.isPurchased = isPurchased;
              land.hasPendingResource = hasPendingResource;
              land.conquestDuration = conquestDuration;
  
              this.loadConquestData(land);
              this.loadUpgradeData(land);
              return land;
            })
          )
        );
  
        return forkJoin(landChecks);
      })
    ).subscribe({
      next: (landsWithPurchases) => {
        this.lands = landsWithPurchases;
        this.groupedLands = this.groupLandsByLevel(this.lands);
        this.isLoading = false; // Finalizar el indicador de carga
      },
      error: () => {
        this.isLoading = false; // Asegurarse de apagar el indicador en caso de error
      }
    });
  }
  // Método que actualiza las conquistas con un intervalo de tiempo
  startConquestUpdateInterval() {
    if (this.conquestUpdateInterval) {
      this.conquestUpdateInterval.unsubscribe(); // Detener el intervalo previo si existe
    }

    // Actualizar cada segundo
    this.conquestUpdateInterval = interval(1000).subscribe(() => {
      this.lands.forEach(land => {
        if (land.isConquering) {
          const progress = this.getConquestProgress(land);
          if (progress >= 100) {
            land.isConquering = false;
          }
          // Forzar la detección de cambios cada segundo
          this.cdr.markForCheck();
        }
      });
    });
  }

  loadConquestData(land: PurchasedLand) {
    const conquestData = localStorage.getItem('conquestData');
    const loggedUserId = Number(localStorage.getItem('user_id')); // Obtener el user_id del usuario actual
    
    if (conquestData) {
      try {
        const conquest = JSON.parse(conquestData);
        
        // Verificar si el user_id en conquestData coincide con el user_id del usuario actual
        if (conquest.userId === loggedUserId && conquest.landId === land.id) {
          land.isConquering = true;
  
          if (conquest.startTime) {
            land.conquestStartTime = conquest.startTime;
          } else {
            const estimatedStartTime = new Date(new Date(conquest.endTime).getTime() - land.conquestDuration!).toISOString();
            land.conquestStartTime = estimatedStartTime;
          }
        }
      } catch (error) {
        console.error("Error al procesar los datos de conquista:", error);
      }
    }
  }
  

  getConquestDuration(land: PurchasedLand): Observable<number> {
    const settingName = `conquista nivel ${land.level} zona ${land.zone}`;
    return this.gameSettingsService.getSettingByName(settingName).pipe(
      map(value => value * 60 * 1000)
    );
  }

  getConquestProgress(land: PurchasedLand): number {
    if (!land.conquestStartTime || !land.conquestDuration) {
      return 0;
    }

    const currentTime = new Date().getTime();
    const startTime = new Date(land.conquestStartTime).getTime();
    const endTime = startTime + land.conquestDuration;

    if (currentTime >= endTime) {
      land.isConquering = false;
      return 100;
    }

    const progress = ((currentTime - startTime) / (endTime - startTime)) * 100;
    return Math.min(Math.round(progress), 100);
  }

  groupLandsByLevel(lands: PurchasedLand[]): { [level: number]: PurchasedLand[] } {
    return lands.reduce((acc: { [level: number]: PurchasedLand[] }, land: PurchasedLand) => {
      const level = Number(land.level);
      if (!acc[level]) {
        acc[level] = [];
      }
      acc[level].push(land);
      return acc;
    }, {});
  }

  getLandImage(land: PurchasedLand): string {
    return land.isPurchased ? `assets/${land.image_comprada || 'default.gif'}` : `assets/${land.image || 'default.png'}`;
  }

  onLandClick(land: PurchasedLand) {
    this.landClick.emit(land);
  }
  loadUpgradeData(land: PurchasedLand) {
    const upgradeState = localStorage.getItem('upgradeState');
  
    if (upgradeState) {
      try {
        const upgrade = JSON.parse(upgradeState);
   
  
        if (upgrade.landId === land.id) {
          land.isUpgrading = upgrade.inProgress;
          land.upgradeStartTime = upgrade.startTime;
          land.upgradeDuration = upgrade.remainingTime;
          this.cdr.markForCheck(); // Forzar la detección de cambios
        }
      } catch (error) {
        console.error("Error al procesar los datos de mejora:", error);
      }
    }
  }
  
  
  getUpgradeProgress(land: PurchasedLand): number {
    if (!land.upgradeStartTime || !land.upgradeDuration) {
      return 0;
    }
  
    const currentTime = new Date().getTime();
    const startTime = new Date(land.upgradeStartTime).getTime();
    const endTime = startTime + land.upgradeDuration;
  

    if (currentTime >= endTime) {
      land.isUpgrading = false;
      return 100;
    }
  
    const progress = ((currentTime - startTime) / (endTime - startTime)) * 100;
  
    return Math.min(Math.round(progress), 100);
  }
  
}
