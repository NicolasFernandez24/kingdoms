import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ResourcesService } from '../../services/resources.service';
import { UserServiceService } from '../../services/user-service.service';
import { ShipsService } from '../../services/ships.service';
import { SalesService } from '../../services/sales.service';
import { RepairsService } from '../../services/repairs.service';
import { Router } from '@angular/router';
import { TournamentService } from '../../services/tournament.service';
import { LandsService } from '../../services/lands-service.service';
import { forkJoin } from 'rxjs';
import { TokenService } from '../../services/token.service';
import { TranslateService } from '@ngx-translate/core';
export interface Sale {
  ship_id: number;
  resource_id: number;
  user_id: number;
  quantity_sold: number;
  value_royal_gold: number;
  before_balance_royal_gold: number;
  after_balance_royal_gold: number;
  sale_date: string;
  
}
interface Resource {
  id: number;
  name: string;
  image: string;
  quantity: number;
}
@Component({
  selector: 'app-sell-resources',
  templateUrl: './sell-resources.component.html',
  styleUrls: ['./sell-resources.component.css']
})
export class SellResourcesComponent implements OnInit {
  resources: any[] = [];
  userId: number = 0;
  isSelling = false;
isRepairing = false;
  userRoyalGold: number = 0;
  selectedResources: any[] = [];
  currentShip: any = null; // Para almacenar la información del barco
  shipStatus: string = 'available'; // Estado del barco
  tripEndTime: Date | null = null; // Para almacenar el tiempo de finalización del viaje
  user: any = {};
  tripCountdown: string = '0m 0s'; 
  userWood: number = 0;  roundedWood: number = 0; rounderWoodrepair:number=0;
  hasPortLand: boolean = false;
  tournaments: any[] = [];
  isTournamentAvailable: boolean = false;
  showHelp:boolean=true
  currentSection: string = 'vender';
  constructor(
    private resourcesService: ResourcesService,
    private userService: UserServiceService,
    private shipsService: ShipsService,
    private salesService: SalesService,
    private cdRef: ChangeDetectorRef,
    private repairsService:RepairsService,
    private router:Router,
    private landsService: LandsService,
    private tokenService:TokenService,
    private tournamentService: TournamentService,
    private translate: TranslateService,
  ) {translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.userId = Number(localStorage.getItem('user_id')); 
    if (this.userId) {
      this.loadUser();
      this.loadUserResources();
      this.loadUserBalance();
      this.loadUserShip(); // Cargar barco y su estado
      
      // Recuperar tiempo de reparación almacenado
      const storedTripEndTime = localStorage.getItem('tripEndTime');
      if (storedTripEndTime) {
        this.tripEndTime = new Date(storedTripEndTime);
        if (this.tripEndTime > new Date()) {
          this.shipStatus = 'on_trip';
          this.startTripCountdown(); // Continuar cuenta regresiva
        } else {
          this.shipStatus = 'available';
          this.updateShipStatus(this.currentShip?.id, 'available');
        }
      }
    
      const storedRepairEndTime = localStorage.getItem('repair_end_time');
      if (storedRepairEndTime) {
        const storedEndTimeDate = new Date(storedRepairEndTime);
        if (storedEndTimeDate > new Date()) {
          this.shipStatus = 'repairing';
          this.startRepairCountdown(); // Iniciar cuenta regresiva
        } else {
          this.shipStatus = 'available';
          this.updateShipStatus(this.currentShip.id, 'available');
        }
      }
    }
    this.loadTournaments()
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
  
  roundWoodValue() {
    // Redondear la cantidad de madera a un número entero
    this.roundedWood = Math.floor(this.userWood);
  }

  getTimeRemaining(): string {
    if (this.tripEndTime) {
      const now = new Date();
      const timeRemaining = this.tripEndTime.getTime() - now.getTime();
      if (timeRemaining > 0) {
        const minutes = Math.floor(timeRemaining / (1000 * 60));
        const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);
        return `${minutes}m ${seconds}s`;
      } else {
        this.shipStatus = 'available';
        this.cdRef.detectChanges();
        this.updateShipStatus(this.currentShip?.id, 'available');
        this.handleShipReturn();
        return '0m 0s';
      }
    }
    return '0m 0s';
  }


  loadUser() {
    if (this.userId) {
      this.userService.getUserById(this.userId).subscribe(user => {
        this.user = user;
        this.loadUserResourcesdetail();
        this.checkIfHasPortLand();
      });
    }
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

  loadUserBalance() {
    this.userService.getUserById(this.userId).subscribe(user => {
      this.userRoyalGold = parseFloat(user.balance_royal_gold);
    });
  }

  loadUserResources() {
    this.resourcesService.getResourcesByUser(this.userId).subscribe(userResources => {
      this.resources = userResources
        .map((userResource: any) => ({
          user_resource_id: userResource.user_resource_id,
          id: userResource.id,
          name: userResource.name,
          image: userResource.image,
          quantity: parseFloat(userResource.quantity),
          value_royal_gold: parseFloat(userResource.value_royal_gold),
          quantityToSell: 0
        }))
        // Filtrar los recursos para excluir la madera (id: 7)
        .filter(resource => resource.id !== 9);
        
      // Asignar la cantidad de madera si existe en los recursos

      const woodResource = userResources.find((resource: any) => resource.id === 9);
      if (woodResource) {
        this.userWood = woodResource.quantity;
        this.roundWoodValue();
      }
    });
  }
  
  loadUserShip() {
    this.shipsService.getShipsByUserId(this.userId).subscribe(ship => {
      if (ship) {
        this.currentShip = ship;
        this.shipStatus = this.currentShip.status;
  
        if (this.shipStatus === 'on_trip') {
          console.log(this.currentShip.trip_end_time)
          // Ya no transformamos la fecha y hora, la manejamos tal cual
          this.tripEndTime = this.currentShip.trip_end_time.getTime();
  
          console.log('Hora de finalización del viaje (UTC proporcionada por el backend): ', this.tripEndTime);
          this.startTripCountdown();
        }
  
        if (this.shipStatus === 'repairing') {
          this.getRepairDetails();
        }
  
        this.getRoundedRepairCost();
        this.cdRef.detectChanges();
      }
    });
  }
  setCurrentSection(section: string): void {
    this.currentSection = section;
  }
  startTripCountdown() {
    // Recuperar tripEndTime de localStorage y convertirlo en un objeto Date
    const storedTripEndTime = localStorage.getItem('tripEndTime');
    if (storedTripEndTime) {
        this.tripEndTime = new Date(storedTripEndTime); // Convertir cadena a Date
    } else {
        console.error('No se encontró tripEndTime en localStorage.');
        return; // Salir si no hay tiempo de finalización
    }

    if (this.tripEndTime instanceof Date && !isNaN(this.tripEndTime.getTime())) {
        const interval = setInterval(() => {
            const now = new Date();
            const nowUTC = new Date(now.getTime() + (now.getTimezoneOffset() * 60000));

            console.log('Hora actual (local):', now);
            console.log('Hora actual (UTC):', nowUTC);
            console.log('Hora de finalización del viaje (UTC):', this.tripEndTime);

            if (this.tripEndTime) {
              const timeRemaining = this.tripEndTime.getTime() - nowUTC.getTime();
         


            console.log('Tiempo restante (ms):', timeRemaining);

            if (timeRemaining > 0) {
                const minutes = Math.floor(timeRemaining / (1000 * 60));
                const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);
                this.tripCountdown = `${minutes}m ${seconds}s`;
                console.log('Tiempo restante (formateado):', this.tripCountdown);
            } else {
                console.log('Viaje finalizado.');
                this.shipStatus = 'broken';
                this.updateShipStatus(this.currentShip?.id, 'broken');
                this.handleShipReturn();
                localStorage.removeItem('tripEndTime');
                this.tripCountdown = '0m 0s';
                clearInterval(interval); // Limpiar el intervalo
            }
          }
        }, 1000); // Actualizar cada segundo
    } else {
        console.error('tripEndTime no es una instancia válida de Date.');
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

  




  startTripTimer(tripDuration: number) {
    const tripDurationInMilliseconds = tripDuration * 60 * 1000; // Convertir minutos a milisegundos
    const now = new Date(); // Fecha y hora actual en local
    const nowUTC = new Date(now.getTime() + (now.getTimezoneOffset() * 60000)); // Convertir la hora actual a UTC
    this.tripEndTime = new Date(nowUTC.getTime() + tripDurationInMilliseconds); // Calcular la hora de finalización en UTC
  
    console.log('Inicio de viaje (local): ', now);
    console.log('Inicio de viaje (UTC): ', nowUTC);
    console.log('Duración del viaje en ms: ', tripDurationInMilliseconds);
    console.log('Tiempo estimado de finalización del viaje (UTC): ', this.tripEndTime);
  
    // Guardar tripEndTime en localStorage
    localStorage.setItem('tripEndTime', this.tripEndTime.toISOString());
  
    // Enviar la hora local al backend, ya que el backend hace la conversión a UTC automáticamente
    this.shipsService.updateShip(this.currentShip.id, {
      status: 'on_trip',
      trip_duration: tripDuration,
      repair_cost: this.currentShip.repair_cost,
      repair_duration: this.currentShip.repair_duration,
      owner_id: this.userId,
      trip_end_time: new Date(now.getTime() + tripDurationInMilliseconds).toISOString() 
    }).subscribe(() => {
      this.startTripCountdown();
    });
  }
  



  updateShipStatus(shipId: number, status: string) {
    const tripEndTime = status === 'available' ? null : this.tripEndTime?.toISOString();

    this.shipsService.updateShip(shipId, {
      status,
      trip_duration: this.currentShip?.trip_duration || 0,
      repair_cost: this.currentShip?.repair_cost || 0,
      repair_duration: this.currentShip?.repair_duration || 0,
      owner_id: this.userId,
      trip_end_time: tripEndTime
    }).subscribe(() => {
      console.log('Estado del barco actualizado:', status);
    }, error => {
      console.error('Error al actualizar el estado del barco:', error);
    });
  }

  createShipForUser() {
    this.shipsService.createShipWithSettings(this.userId).subscribe(response => {
      this.currentShip = response;
      if (this.currentShip) {
        this.handleShipCreation(this.currentShip.id);
      } else {
        console.error('Error: No se pudo obtener el barco creado.');
      }
    });
  }

  handleShipCreation(shipId: number) {
    this.createSalesRecord();
    this.updateShipStatus(shipId, 'on_trip');
    this.tripEndTime = new Date(Date.now() + this.currentShip.trip_duration * 60 * 1000); // Establecer tiempo de finalización
    this.startTripTimer(this.currentShip.trip_duration);
  
    this.router.navigate(['/home']);
  }

  handleShipReturn() {
  
    console.log('Iniciando proceso de actualización de recursos y balance.');

    this.salesService.getSales().subscribe((sales: Sale[]) => {
        const salesForShip = sales.filter(sale => sale.ship_id === this.currentShip.id);

        if (salesForShip.length === 0) {
            console.error('Error: No se encontraron ventas para el barco.');
            return;
        }

        let totalRoyalGoldEarned = 0;
       
        salesForShip.forEach((sale: Sale) => {
            const valueRoyalGold = Number(sale.value_royal_gold);
            
            totalRoyalGoldEarned += valueRoyalGold;
        });

        // Actualiza el royal_gold una sola vez
        this.userRoyalGold += totalRoyalGoldEarned;
        console.log('Balance actualizado después de la venta:', this.userRoyalGold);

        this.userService.updateUserRoyalGold(this.userId, this.userRoyalGold).subscribe(() => {
            console.log('Balance de royal_gold actualizado en la base de datos');
        }, error => {
            console.error('Error al actualizar el balance de royal_gold:', error);
        });

        // Actualiza el estado del barco a 'broken'
        this.updateShipStatus(this.currentShip.id, 'broken');

        // Limpia los recursos seleccionados después de la venta
        this.selectedResources = [];
        this.loadUserResources();
        localStorage.removeItem('tripEndTime');
        alert('Recursos y royal_gold actualizados con éxito.');
        window.location.reload(); // Recargar la página
    }, error => {
        console.error('Error al obtener las ventas:', error);
    });
}



  
onQuantityChange(resource: any) {
  // Restablecer el mensaje de error
  resource.errorMessage = '';

  if (resource.quantityToSell > resource.quantity) {
    // Establecer un mensaje de error si el usuario intenta vender más de lo que tiene
    resource.errorMessage = `No puedes vender más de ${resource.quantity} unidades de ${resource.name}.`;
    resource.quantityToSell = resource.quantity; // Restablece al máximo permitido
  } 

  // Actualizar recursos seleccionados si la cantidad es válida
  if (!resource.errorMessage) {
    this.onSelectResource(resource);
  }
}


updateUserResources(resourceId: number, quantitySold: number) {
  this.resourcesService.getResourcesByUser(this.userId).subscribe((resources) => {
      // Encuentra el recurso en el inventario del usuario
      const userResource = resources.find(r => r.id === resourceId);
      
      if (userResource) {
          // Calcula la nueva cantidad del recurso
          const updatedQuantity = userResource.quantity - quantitySold;

          if (updatedQuantity < 0) {
              console.error('Error: La cantidad vendida excede la cantidad disponible.');
              return;
          }

          // Prepara el objeto para actualizar el recurso del usuario
          const updatedUserResource = {
              user_id: this.userId,
              resource_id: resourceId,
              quantity: updatedQuantity
          };
          console.log(updatedUserResource)
          // Actualiza el recurso en el backend
          this.resourcesService.updateUserResource(userResource.user_resource_id, updatedUserResource).subscribe(
              (response) => {
                  console.log('Recurso actualizado:', response);
              },
              (error) => {
                  console.error('Error al actualizar el recurso:', error);
              }
          );
      } else {
          console.error('Error: El recurso no se encontró en el inventario del usuario.');
      }
  });
}

  calculateTotalRoyalGold(): number {
    return this.selectedResources.reduce((total, resource) => {
      return total + (parseFloat(resource.value_royal_gold) * parseInt(resource.quantityToSell, 10));
    }, 0);
  }

  onSelectResource(resource: any) {
    console.log('Recurso seleccionado:', resource);
  
    // Validar que la cantidad ingresada sea un número entero positivo
    if (resource.quantityToSell && resource.quantityToSell > 0 && Number.isInteger(resource.quantityToSell)) {
      const selectedResource = this.selectedResources.find(r => r.id === resource.id);
      
      if (selectedResource) {
        selectedResource.quantityToSell = resource.quantityToSell;
      } else {
        this.selectedResources.push({...resource, quantityToSell: resource.quantityToSell});
      }
  
      console.log('Recursos seleccionados actualizados:', this.selectedResources);
    } else {
      alert('Por favor, ingrese una cantidad válida (número entero positivo).');
    }
  }
  
  validateNumberInput(event: KeyboardEvent) {
    const validKeys = [
      'Backspace', 'Tab', 'Enter', 'Escape', 'ArrowLeft', 'ArrowRight', 'Home', 'End'
    ];
  
    if (validKeys.includes(event.key)) {
      return; // Permitir teclas especiales
    }
  
    if (!/^\d+$/.test(event.key)) {
      event.preventDefault(); // Evitar caracteres no numéricos
    }
  }
  
  goToHome() {
    // Navegar al home
    this.router.navigate(['/home'])
  }

  onSellResources() {
    console.log('Intento de venta de recursos. Estado del barco:', this.shipStatus);
    console.log('Recursos seleccionados:', this.selectedResources); // Verifica los recursos seleccionados
  
    if (this.shipStatus === 'available') {
      
        if (this.selectedResources.length > 0) {
          this.isSelling = true; // Inicia el loader
            // Descuenta los recursos antes de iniciar el viaje
            this.selectedResources.forEach(resource => {
                this.updateUserResources(resource.id, resource.quantityToSell); // Descontar recursos aquí
            });
  
            
  
            // Inicia el viaje
            this.createShipForUser();
            this.isSelling = false; // Detiene el loader
        } else {
            alert('Por favor, seleccione los recursos que desea vender.');
        }
    } else {
        alert('El barco está ocupado. Espere a que regrese antes de vender más recursos.');
    }
  }
  
  createSalesRecord() {
    if (this.selectedResources.length === 0) {
        console.error('Error: No se han seleccionado recursos.');
        return;
    }

    // Procesar cada recurso una sola vez
    this.selectedResources.forEach(resource => {
        const quantityToSell = parseInt(resource.quantityToSell, 10);
        const valueRoyalGoldTotal = parseFloat(resource.value_royal_gold) * quantityToSell;

        console.log(`Recurso: ${resource.name}, Cantidad a vender: ${quantityToSell}, Valor total: ${valueRoyalGoldTotal}`);

        const saleRecord = {
            ship_id: this.currentShip.id,
            resource_id: resource.id,
            user_id: this.userId,
            quantity_sold: quantityToSell,
            value_royal_gold: valueRoyalGoldTotal,
            before_balance_royal_gold: this.userRoyalGold,
            after_balance_royal_gold: this.userRoyalGold + valueRoyalGoldTotal,
            sale_date: new Date().toISOString()
        };

        // Evitar múltiples registros de venta
        this.salesService.createSale(saleRecord).subscribe(() => {
            console.log('Venta registrada con éxito:', saleRecord);
        }, error => {
            console.error('Error al registrar la venta:', error);
        });
    });
}


onRepairShip() {
  if (this.roundedWood >= this.rounderWoodrepair) {
      this.isRepairing = true; // Inicia el loader
      
      const repair = {
          ship_id: this.currentShip.id,
          user_id: this.currentShip.owner_id,
          wood_used: this.currentShip.repair_cost,
          repair_cost: this.currentShip.repair_cost
      };
      
      this.repairsService.createRepair(repair).subscribe(
          response => {
              this.userWood -= this.rounderWoodrepair;
              this.shipStatus = 'repairing';
              this.updateShipStatus(this.currentShip.id, this.shipStatus);
              this.getRepairDetails();
              this.isRepairing = false; // Detiene el loader
          },
          error => {
              console.error('Error creando la reparación:', error);
              this.isRepairing = false; // Detiene el loader en caso de error
          }
      );
  }
}

getRoundedRepairCost() {
  this.rounderWoodrepair=Math.floor(this.currentShip.repair_cost);
}

getRepairDetails() {
  this.repairsService.getRepairByShipId(this.currentShip.id).subscribe(
    repair => {
      if (repair && repair.repair_end_time) {
        console.log("Repair end time from server:", repair.repair_end_time);

        // Interpretar la fecha en UTC directamente
        const repairEndTimeUTC = new Date(repair.repair_end_time + 'Z').getTime(); // Añadir 'Z' para tratarlo como UTC
        const currentTime = new Date().getTime(); // Hora actual en milisegundos
        console.log("Current time:", new Date(currentTime).toISOString());
        console.log("Repair end time in UTC:", new Date(repairEndTimeUTC).toISOString());

        this.currentShip.repair_end_time = repairEndTimeUTC;

        if (repairEndTimeUTC <= currentTime) {
          console.log("Repair end time has already passed. Setting ship status to available.");
          this.shipStatus = 'available';
          this.updateShipStatus(this.currentShip.id, this.shipStatus);
        } else {
          console.log("Starting repair countdown.");
          this.startRepairCountdown(); // Iniciar cuenta regresiva
        }
      } else {
        console.error('Error: No se encontró la fecha de finalización de la reparación.');
      }
    },
    error => {
      console.error('Error fetching repair details:', error);
    }
  );
}

startRepairCountdown() {
  if (this.currentShip && this.currentShip.repair_end_time) {
    const repairEndTimeUTC = this.currentShip.repair_end_time; // Ya en milisegundos

 

    const intervalId = setInterval(() => {
      // Obtener el tiempo actual en milisegundos
      const currentTimeLocal = new Date().getTime();
   

      // Calcular el tiempo restante
      const timeRemaining = repairEndTimeUTC - currentTimeLocal;
   

      if (timeRemaining <= 0) {
        clearInterval(intervalId);
        this.shipStatus = 'available';
        this.updateShipStatus(this.currentShip.id, this.shipStatus);
        localStorage.removeItem('repair_end_time'); // Limpiar tiempo de reparación en localStorage
      } else {
        this.tripCountdown = this.formatTimeRemaining(timeRemaining);
      }
    }, 1000);
  } else {
    console.error('Error: currentShip or repair_end_time is not defined.');
  }
}

formatTimeRemaining(time: number): string {
  const minutes = Math.floor((time % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((time % (1000 * 60)) / 1000);
  return `${minutes}m ${seconds}s`;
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

sellResources() {
  if (!this.hasPortLand) {
    alert('Debes tener una land tipo Port para vender recursos.');
  } else {
    
    
const token = this.tokenService.generateRouteToken('/sell-resources');
    this.router.navigate(['/token', token]); // Navegar usando el token
  }
}




}

