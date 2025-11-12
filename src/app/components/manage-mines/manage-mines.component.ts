import { Component, OnInit } from '@angular/core';
import { AllianceMinesService } from '../../services/alliance-mines.service';
import { AllianceService } from '../../services/alliance-service.service';
import { GameSettingsService } from '../../services/game-settings.service';
import { Router } from '@angular/router';
import { UserServiceService } from '../../services/user-service.service';
import { AllianceMineUserService } from '../../services/alliance-mine-user.service';
import { ResourcesService } from '../../services/resources.service';
import { TranslateService } from '@ngx-translate/core';
import { min } from 'rxjs';
interface Resource {
  id: number;
  name: string;
  image: string;
  quantity: number;
}
@Component({
  selector: 'app-manage-mines',
  templateUrl: './manage-mines.component.html',
  styleUrls: ['./manage-mines.component.css']
})
export class ManageMinesComponent implements OnInit {
  allMines: any[] = [];
  ownedMines: any[] = [];
  unownedMines: any[] = [];
  userId: number = 0;
  userAlliance: any = null;
  isLeader: boolean = false;
  message: string = '';
  user:any={}
  messageType: 'success' | 'error' = 'success';
  minePrice: number = 0;
  showClaimResourceButton: { [key: number]: boolean } = {}; 
  showSuccessMessage: boolean = false;
  succesMessage:string='';
resourceImage:string='';
isCoLeader:boolean=false
isLoading: boolean = false; // Agregar esta variable al principio de tu clase
  constructor(
    private allianceMinesService: AllianceMinesService,
    private allianceService: AllianceService,
    private gameSettingsService: GameSettingsService,
    private router: Router,
    private userService: UserServiceService,
    private allianceMineUserService: AllianceMineUserService,
    private resourceService:ResourcesService,
    private translate: TranslateService,
  ) { translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.userId = Number(localStorage.getItem('user_id'));
    if (this.userId) {
      this.loadUser();
      this.loadUserAlliance();
      this.loadMinePrice();
    }
    
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  loadUserAlliance() {
    this.allianceService.getAllianceByUserId(this.userId).subscribe(alliance => {
      if (alliance) {
        this.userAlliance = alliance;
        this.isLeader = this.userAlliance.role === 'leader';
        this.isCoLeader=this.userAlliance.role==='co-leader'
        this.loadMines();
      }
    });
  }

  loadMinePrice() {
    this.gameSettingsService.getSettingByName('precio mina allianza').subscribe(price => {
      this.minePrice = parseInt(price, 10);
    });
  }

  loadMines() {
    if (this.userAlliance) {
      this.allianceMinesService.getMinesByAllianceId(this.userAlliance.id).subscribe(mines => {
        this.ownedMines = mines;

        // Ahora cargamos el estado de pago del usuario
        this.allianceMineUserService.getAllianceMineUsersByUserId(this.userId).subscribe((paymentStatuses: any[]) => {
          // Fusionamos el estado de pago con las minas
          this.ownedMines = this.ownedMines.map(mine => {
            const paymentStatus = paymentStatuses.find(
              (status: any) => status.mine_id === mine.id // Buscar por mine_id, ya que ahora está en alliance_mine_user
            );
            return {
              ...mine,
              pago: paymentStatus ? paymentStatus.pago : 0
            };
          });
          console.log( this.ownedMines)
          this.loadAllMines(); // Llamar a loadAllMines después de cargar el estado de pago
        });
      });
    }
  }

  loadAllMines() {
    this.allianceMinesService.getAllMines().subscribe(mines => {
      this.allMines = mines;

      this.filterUnownedMines();
      this.ownedMines.forEach(mine => {
        this.checkPendingResources(mine.id);
    });
    });
  }

  filterUnownedMines() {
    const ownedMineIds = this.ownedMines.map(mine => mine.id);
    this.unownedMines = this.allMines.filter(mine => !ownedMineIds.includes(mine.id));
  }



purchaseMine(mineId: number) {
  if (this.userAlliance) {
    // Mostrar el loader
    this.isLoading = true;

    // Retrieve the current balance of Silver Coins for the alliance
    this.allianceService.getAllianceById(this.userAlliance.id).subscribe(alliance => {
      if (alliance.balance_silver_coins < this.minePrice) {
        // Not enough Silver Coins, show an error message
        this.showMessage('La alianza no tiene suficientes Silver Coins para comprar esta mina', 'error');
        this.isLoading = false; // Ocultar el loader
        return; // Exit the function early
      }

      // Proceed with the purchase if enough coins are available
      this.allianceMinesService.purchaseMine(mineId, this.userAlliance.id).subscribe(
        response => {
          this.isLoading = false; // Ocultar el loader
          if (response.message === 'Alliance mine purchased and users registered') {
            this.showMessage('Mina comprada exitosamente', 'success');
            this.loadMines();
          } else {
            this.showMessage('Respuesta inesperada del servidor', 'error');
          }
        },
        error => {
          this.isLoading = false; // Ocultar el loader
          let errorMessage = 'Error desconocido';
          if (error.error && error.error.message) {
            errorMessage = error.error.message;
          }
          this.showMessage(errorMessage, 'error');
          console.error('Error al comprar la mina:', error);
        }
      );
    }, error => {
      this.isLoading = false; // Ocultar el loader
      this.showMessage('Error al obtener la información de la alianza.', 'error');
      console.error('Error al obtener la alianza:', error);
    });
  }
}
  
  

  enableMine(mineId: number) {
    this.isLoading=true
    // Primero, obtener el alliance_mine_owners_id asociado con la mina
    this.allianceMinesService.getAllianceMineOwnerId(mineId, this.userAlliance.id).subscribe(allianceMineOwnerId => {
      // Luego, proceder con la habilitación de la mina como ya lo haces
      this.gameSettingsService.getSettingByName('precio mina allianza').subscribe(price => {
        const minePrice = parseInt(price, 10);
        this.userService.getUserById(this.userId).subscribe(user => {
          if (user.balance_royal_gold >= minePrice) {
            const newBalance = user.balance_royal_gold - minePrice;
            this.userService.updateUserRoyalGold(this.userId, newBalance).subscribe(() => {
              this.allianceMineUserService.updatePaymentStatus(this.userId, mineId, allianceMineOwnerId.alliance_mine_owners_id, true).subscribe(
                response => {
                  if (response.message === 'Payment status updated' || response.message === 'Alliance mine user created and payment status updated') {
                    this.showMessage('Mina habilitada exitosamente', 'success');
                    this.isLoading=false
                    this.loadMines(); // Refrescar la lista de minas
                  } else {
                    this.isLoading=false
                    this.showMessage('Respuesta inesperada del servidor', 'error');
                  }
                },
                error => {
                  this.isLoading=false
                  let errorMessage = 'Error desconocido';
                  if (error.error && error.error.message) {
                    errorMessage = error.error.message;
                  }
                  this.showMessage(errorMessage, 'error');
                  this.isLoading=false
                  console.error('Error al habilitar la mina:', error);
                }
              );
            });
          } else {
            this.isLoading=false
            this.showMessage('No tienes suficientes Royal Gold para habilitar esta mina', 'error');
          }
        });
      });
    });
  }

  checkPendingResources(mineId: number) {
    const userId = this.userId; // Suponiendo que ya tienes el userId almacenado

    // Obtener el ID del propietario de la mina
    this.allianceMinesService.getAllianceMineOwnerId(mineId, this.userAlliance.id).subscribe(ownerResponse => {
     
        const allianceMineOwnerId = ownerResponse.alliance_mine_owners_id; // Asegúrate de que el ID esté en la respuesta
       
        // Verificar si hay recursos pendientes
        this.allianceMinesService.checkPendingResource(userId, allianceMineOwnerId).subscribe(response => {
            // Verificamos el campo "canClaim" que proviene del backend
            console.log(response.canClaim)
            if (response.canClaim) {
                this.showClaimResourceButton[mineId] = true; // Almacena el estado de visibilidad del botón por mina
            } else {
                this.showClaimResourceButton[mineId] = false;
            }
        }, error => {
            console.error('Error al verificar los recursos pendientes', error);
        });
    }, error => {
        console.error('Error al obtener el ID del propietario de la mina:', error);
        this.showMessage('No se pudo obtener el propietario de la mina.', 'error');
    });
}

claimResources(mineId: number) {
  this.isLoading=true
  const userId = this.userId; // Suponiendo que ya tienes el userId almacenado
  // Obtener el ID del propietario de la mina
  this.allianceMinesService.getAllianceMineOwnerId(mineId, this.userAlliance.id).subscribe(ownerResponse => {
    const allianceMineOwnerId = ownerResponse.alliance_mine_owners_id; // Asegúrate de que el ID esté en la respuesta

    // Luego, utiliza allianceMineOwnerId en la reclamación de recursos
    this.allianceMinesService.claimAllianceMine(userId, mineId, allianceMineOwnerId).subscribe(response => {
      if (response.message && response.resource_id) {
        // Si la respuesta contiene el resource_id, hacemos la solicitud para obtener los detalles del recurso
        this.resourceService.getResourceById(response.resource_id).subscribe(resource => {
          // Mostrar mensaje de éxito con el nombre del recurso y su imagen
          this.isLoading=false
          this.succesMessage = `Recurso reclamado: ${resource.name}`;
          this.resourceImage = `assets/${resource.image}`; // Ruta de la imagen del recurso
          this.showSuccessMessage = true;

          setTimeout(() => {
            this.showSuccessMessage = false; // Ocultar después de 3 segundos
            this.loadMines(); // Refrescar la lista de minas
            window.location.reload(); // Recargar la página después de 3 segundos
          }, 3000);
        }, error => {
          this.isLoading=false
          this.showMessage('Error al obtener los detalles del recurso reclamado.', 'error'); // Manejo de error si no se obtienen detalles del recurso
        });
      } else {
        this.isLoading=false
        this.showMessage('Error al reclamar el recurso.', 'error'); // Mensaje de error si no hay éxito
      }
    }, error => {
      this.isLoading=false
      this.showMessage('Ocurrió un error en la solicitud.', 'error'); // Captura el error si algo falla en el servidor
      console.error('Error al reclamar recursos:', error);
    });
  }, error => {
    this.isLoading=false
    console.error('Error al obtener el ID del propietario de la mina:', error);
    this.showMessage('No se pudo obtener el propietario de la mina.', 'error');
  });
}


loadUser() {
  this.userId = Number(localStorage.getItem('user_id')); 
  if (this.userId) {
    this.userService.getUserById(+this.userId).subscribe(user => {
      this.user = user;
      
     
      this.loadUserResources()
    });
  }
}
loadUserResources() {
this.resourceService.getAllResources().subscribe((allResources: Resource[]) => {
  this.resourceService.getResourcesByUser(this.userId).subscribe((userResources: Resource[]) => {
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

  goAlliance() {
    this.router.navigate(['/alliances']);
  }

  showMessage(message: string, type: 'success' | 'error') {
    console.log('Mensaje:', message);
    console.log('Tipo:', type);
    this.message = message;
    this.messageType = type;
    setTimeout(() => {
      this.message = '';
    }, 5000);
  }

  shouldShowEnableButton(mineId: number): boolean {
    // Asegúrate de verificar el estado de pago utilizando el mine_id
    const mineUser = this.ownedMines.find(mine => mine.id === mineId);
    return mineUser ? mineUser.pago === 0 : false;
  }
}
