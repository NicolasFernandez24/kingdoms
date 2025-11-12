  import { Component, OnInit } from '@angular/core';
  import { UserServiceService } from '../../services/user-service.service';
  import { ResourcesService } from '../../services/resources.service';
  import { LandsService } from '../../services/lands-service.service';
  import { ChangeDetectorRef } from '@angular/core';
  import { forkJoin, of, catchError } from 'rxjs';
  import { HttpErrorResponse } from '@angular/common/http';
import { TechnologiesService } from '../../services/technologies.service';
import { AllianceService } from '../../services/alliance-service.service';
import { StructuresService } from '../../services/structure.service';
import { UserStructureService } from '../../services/user-structure.service';
import { GameSettingsService } from '../../services/game-settings.service';
 
  interface Resource {
    id: number;
    name: string;
    image: string;
    quantity: number;
    user_resource_id:number
  }
  export interface User {
    id: number;
    username: string;
    email: string;
    balance_royal_gold: number;
    balance_silver: number;
    wallet_metamask_bsc: string;
  }
  interface Land {
    id: number;
    zone: string;
    level: number;
    inteligencia: number;
  }
  
  export interface StructureUpgrade {
    level: number;
    benefit_increase: number;
    cost: number;
    time: number;
    // Agrega otros campos que puedan ser relevantes
  }
  @Component({
    selector: 'app-players-admin',
    templateUrl: './players-admin.component.html',
    styleUrls: ['./players-admin.component.css']
  })
  export class PlayersAdminComponent implements OnInit {
    users: any[] = [];
    resources: any[] = [];
    lands: any[] = [];
    selectedUser: any | null = null;
    selectedResourceId: number | null = null;
    resourceQuantity: number = 0;
    selectedLandId: number | null = null;
    isLoading = true;
    searchQuery: string = ''; // Variable para la búsqueda
    // Flags for dialog visibility
    inteligenciaTierra: boolean = false; // Valor por defec
    isAddResourceDialogVisible = false;
    isAddLandDialogVisible = false;
    isEditUserDialogVisible = false;
    isUserDetailsVisible = false;
    emailQuery: string = ''; // Nueva variable para búsqueda por email
    walletQuery: string = ''; // Nueva variable para búsqueda por wallet
    // User's resources and lands
    selectedUserResources: any[] = [];
    UserResources: any[] = [];
    selectedUserLands: any[] = [];
    isEditResourcesDialogVisible: boolean = false;
    selectedResourceToEdit: Resource | null = null;
    selectedZone: string | null = null; // Almacena la zona seleccionada
  selectedLevel: number | null = null; // Almacena el nivel seleccionado
  levels: number[] = []; // Almacena los niveles disponibles según la zona seleccionada
  filteredLands: any[] = []; //
  zones: string[] = []; // Cambia el tipo según sea necesario
  isRoyalGoldAsc = true;
  isSilverAsc = true;
  sortColumn: string = '';
  isGoldNuggetAsc: boolean | undefined;
  isSapphireAsc: boolean | undefined;
  isEmeraldAsc: boolean | undefined;
  isRubyAsc: boolean | undefined;
  isWoodAsc: boolean | undefined;
  isCalculatingIncome: boolean = false; 
  isLevelDialogVisible = false; // Para controlar la visibilidad del diálogo
  structureId:number=0
  selectedStructureId: number=0; // Asegúrate de que este tipo coincida con lo que estás esperando.
  successMessage:string=''
  selectedStructureUpgrades: any[] = [];

  isDailyIncomeAsc: boolean = false; // Agrega esta línea
    constructor(
      private userService: UserServiceService,
      private resourcesService: ResourcesService,
      private landsService: LandsService,
      private cd: ChangeDetectorRef ,// Add ChangeDetectorRef
      private allianceService:AllianceService,
      private technologiesService:TechnologiesService,
      private structureService:StructuresService,
      private userStructureService: UserStructureService,
      private game: GameSettingsService

    ) {}
   


    ngOnInit(): void {
      this.loadUsers();
      this.loadResources();
      this.loadLands();
    }
    confirmDeleteUser(user: any): void {
      const confirmed = window.confirm(`¿Estás seguro de que quieres eliminar al usuario ${user.username}?`);
      if (confirmed) {
        this.deleteUser(user.id);
      }
    }
  
    // Llamar al servicio para eliminar el usuario
    deleteUser(userId: number): void {
      this.userService.deleteUser(userId).subscribe(
        () => {
          this.users = this.users.filter(user => user.id !== userId); // Eliminar el usuario de la lista localmente
          alert('Usuario eliminado exitosamente.');
        },
        (error) => {
          console.error('Error eliminando el usuario:', error);
          alert('Hubo un error al eliminar el usuario.');
        }
      );
    }
    loadlevel(landId: number) {
      this.structureService.getStructureByLandId(landId).subscribe(structure => {
        if (structure) {
          // Guardar la estructura para mostrar sus niveles
          this.structureId=structure.id
          this.selectedStructureUpgrades = structure;
    
          // Ahora obtenemos los niveles de actualización para esa estructura
          this.structureService.getStructureUpgrades(structure.id).subscribe(upgrades => {
            this.selectedStructureUpgrades = upgrades; // Actualizamos la lista de upgrades
            console.log(this.selectedStructureUpgrades);
            this.selectedLevel = null; // Reinicia la selección de nivel
          }, error => {
            console.error('Error al obtener las mejoras de la estructura:', error);
            // Manejo de errores
          });
        } else {
          console.error('No se encontró la estructura para el ID de tierra dado.');
        }
      }, error => {
        console.error('Error al obtener la estructura por ID de tierra:', error);
        // Manejo de errores
      });
    }
    
    // Método para actualizar el nivel de la estructura
    updateStructureLevel(userId: number, newLevel: number) {
      console.log(userId, this.structureId, newLevel);
      // Primero, obtenemos la estructura de usuario utilizando el userId y structureId
      this.userStructureService.getUserStructuresByStructureId(this.structureId, userId).subscribe(currentStructure => {
        if (currentStructure) {
          console.log(currentStructure);
          const userStructureId = currentStructure.id;
    
          // Obtener todos los niveles de la estructura según el ID de la estructura
          this.structureService.getStructureUpgrades(this.structureId).subscribe(upgrades => {
            console.log(upgrades);
            const selectedUpgrade = upgrades.find((upgrade: StructureUpgrade) => upgrade.level == newLevel);
            console.log(selectedUpgrade);
            if (selectedUpgrade) {
              const updatedStructure = {
                user_id: userId,
                structure_id: this.structureId,
                current_level: newLevel,
                upgrade_cost: selectedUpgrade.cost,
                upgrade_time: selectedUpgrade.time,
                benefit: selectedUpgrade.benefit_increase,
                cost: selectedUpgrade.cost
              };
    
              // Actualizamos la estructura de usuario con el ID obtenido
              this.userStructureService.updateUserStructure(userStructureId, updatedStructure).subscribe(response => {
                console.log('Estructura de usuario actualizada:', response);
                // Mostrar mensaje de éxito
                this.successMessage = '¡La estructura de usuario ha sido actualizada con éxito!';
    
                // Aquí puedes agregar cualquier lógica adicional
              }, error => {
                console.error('Error al actualizar la estructura de usuario:', error);
              });
            } else {
              console.error('No se encontró la mejora para el nivel seleccionado:', newLevel);
            }
          }, error => {
            console.error('Error al obtener las mejoras de la estructura:', error);
          });
        } else {
          console.error('No se encontró la estructura de usuario para los IDs dados.');
        }
      }, error => {
        console.error('Error al obtener la estructura de usuario:', error);
      });
    }
    
    loadUsers(): void {
      this.userService.getUsers().subscribe(
        (data) => {
          this.users = data;
          this.isLoading = false;
          this.loadResourcesForUsers(this.users);
          // Llamar a la función de cálculo de ingresos diarios
          this.calculateDailyIncomeForAllUsers();
        },
        (error) => {
          console.error('Error loading users', error);
          this.isLoading = false;
        }
      );
    }
    
    async calculateDailyIncomeForAllUsers() {
      this.isCalculatingIncome = true;
    
      const allUsers = this.users; // Asegúrate de que `this.users` tenga todos los usuarios cargados
      
      // Iterar sobre cada usuario
      for (const user of allUsers) {
        try {
          const userLands = await this.landsService.getUserLandsByUserId(user.id).toPromise();
          user.dailyIncome = 0; // Inicializa a 0 si no tiene tierras
    
          if (!userLands || userLands.length === 0) continue;
    
          // Agrupar tierras por zona y nivel
          const landGroups = userLands.reduce((acc, land: Land) => {
            const key = `${land.zone}-${land.level}`;
            acc[key] = acc[key] || { count: 0, lands: [] };
            acc[key].count += 1;
            acc[key].lands.push(land);
            return acc;
          }, {});
    
          // Obtener datos de alianza
          let allianceContribution = 0;
          const userAlliance = await this.allianceService.getAllianceByUserId(user.id).toPromise();
          if (userAlliance) {
            allianceContribution = userAlliance.aporte || 0;
          }
    
          // Calcular ingresos totales
          const totalIncomePromises = Object.keys(landGroups).map(async (group) => {
            const [zone, level] = group.split('-');
            const landsInGroup = landGroups[group]?.lands || [];
    
            // Obtener valores de configuración
            const settingName = `silver dia nivel ${level} zona ${zone}`;
            const gameValue = parseFloat(await this.game.getSettingByName(settingName).toPromise());
    
            const inteligenciaBonusSettingName = `beneficio inteligencia zona ${zone}`;
            const inteligenciaBonusPerMinute = parseFloat(await this.game.getSettingByName(inteligenciaBonusSettingName).toPromise());
    
            let totalIncome = 0;
    
            // Obtener tecnologías de alianza
            const allianceTechnologies = await this.technologiesService.getAllianceTechnologies(userAlliance.id).toPromise();
            const techBenefit = allianceTechnologies.find((tech: any) => tech.name === 'comercio')?.benefit || 0;
    
            const userStructures = await this.userStructureService.getUserStructuresByUserId(user.id).toPromise();
    
            // Calcular ingresos por cada tierra
            for (const land of landsInGroup) {
              let landIncome = gameValue;
    
              // Aplicar bonificaciones
              if (land.inteligencia === 1) {
                landIncome += gameValue * inteligenciaBonusPerMinute;
              }
    
              if (techBenefit > 0) {
                landIncome += landIncome * techBenefit;
              }
    
              // Aplicar bonificaciones de estructuras
              for (const userStructure of userStructures) {
                const structureInfo: any = await this.structureService.getStructureById(userStructure.structure_id).toPromise();
                if (structureInfo && structureInfo.type === 'ayuntamiento') {
                  landIncome += landIncome * userStructure.benefit; // Aplica la bonificación
                  break;
                }
              }
    
              totalIncome += landIncome;
            }
    
            return totalIncome;
          });
    
          // Esperar todos los ingresos y sumarlos
          const incomes = await Promise.all(totalIncomePromises);
          const totalIncome = incomes.reduce((sum, income) => sum + (income || 0), 0);
    
          // Aplicar deducción de alianza
          const allianceDeduction = totalIncome * allianceContribution;
          user.dailyIncome = totalIncome - allianceDeduction;
    
        } catch (error) {
          console.error(`Error al calcular el ingreso diario para el usuario ${user.username}`, error);
          user.dailyIncome = 0; // Asigna 0 en caso de error
        }
      }
    
      this.isCalculatingIncome = false;
    }
    
    sortDailyIncome() {
      this.isDailyIncomeAsc = !this.isDailyIncomeAsc;
    
      console.log('Sorting Daily Income:', this.isDailyIncomeAsc);
    
      // Copia la lista de usuarios
      this.users = [...this.users].sort((a, b) => {
        const incomeA = a.dailyIncome || 0; // Asegúrate de que sea un número
        const incomeB = b.dailyIncome || 0; // Asegúrate de que sea un número
    
        console.log(`Comparing Daily Income: ${incomeA} vs ${incomeB}`);
    
        return this.isDailyIncomeAsc ? incomeA - incomeB : incomeB - incomeA;
      });
    
      // Forzar la detección de cambios
      this.cd.detectChanges();
    }
    
    
      
    sortGoldNugget() {
      this.isGoldNuggetAsc = !this.isGoldNuggetAsc;
    
      console.log('Sorting Gold Nugget:', this.isGoldNuggetAsc);
      console.log('Selected User Resources:', this.selectedUserResources);
    
      // Copia la lista de usuarios
      this.users = [...this.users].sort((a, b) => {
        // Busca los recursos del usuario en `selectedUserResources`
        const userResourceA = this.selectedUserResources.find(userRes => userRes.userId === a.id);
        const userResourceB = this.selectedUserResources.find(userRes => userRes.userId === b.id);
    
        const resourceA = userResourceA ? this.getResourceQuantity(a.id, 'Gold Nugget') : 0;
        const resourceB = userResourceB ? this.getResourceQuantity(b.id, 'Gold Nugget') : 0;
    
        console.log(`Comparing Gold Nugget: ${resourceA} vs ${resourceB}`);
    
        return this.isGoldNuggetAsc ? resourceA - resourceB : resourceB - resourceA;
      });
    
      // Forzar la detección de cambios
      this.cd.detectChanges();
    }
    
    
    
    sortSapphire() {
      this.isSapphireAsc = !this.isSapphireAsc;
    
      console.log('Sorting Sapphire:', this.isSapphireAsc);
    
      this.users = [...this.users].sort((a, b) => {
        const userResourceA = this.selectedUserResources.find(userRes => userRes.userId === a.id);
        const userResourceB = this.selectedUserResources.find(userRes => userRes.userId === b.id);
    
        const resourceA = userResourceA ? this.getResourceQuantity(a.id, 'Sapphire') : 0;
        const resourceB = userResourceB ? this.getResourceQuantity(b.id, 'Sapphire') : 0;
    
        console.log(`Comparing Sapphire: ${resourceA} vs ${resourceB}`);
    
        return this.isSapphireAsc ? resourceA - resourceB : resourceB - resourceA;
      });
    
      this.cd.detectChanges();
    }

  
    closeUserDetails() {
      this.isUserDetailsVisible = false;
      document.body.style.overflow = 'auto'; // Restaurar el scroll del body
    }
    sortEmerald() {
      this.isEmeraldAsc = !this.isEmeraldAsc;
    
      console.log('Sorting Emerald:', this.isEmeraldAsc);
    
      this.users = [...this.users].sort((a, b) => {
        const userResourceA = this.selectedUserResources.find(userRes => userRes.userId === a.id);
        const userResourceB = this.selectedUserResources.find(userRes => userRes.userId === b.id);
    
        const resourceA = userResourceA ? this.getResourceQuantity(a.id, 'Emerald') : 0;
        const resourceB = userResourceB ? this.getResourceQuantity(b.id, 'Emerald') : 0;
    
        console.log(`Comparing Emerald: ${resourceA} vs ${resourceB}`);
    
        return this.isEmeraldAsc ? resourceA - resourceB : resourceB - resourceA;
      });
    
      this.cd.detectChanges();
    }
    
    
    sortRuby() {
      this.isRubyAsc = !this.isRubyAsc;
    
      console.log('Sorting Ruby:', this.isRubyAsc);
    
      this.users = [...this.users].sort((a, b) => {
        const userResourceA = this.selectedUserResources.find(userRes => userRes.userId === a.id);
        const userResourceB = this.selectedUserResources.find(userRes => userRes.userId === b.id);
    
        const resourceA = userResourceA ? this.getResourceQuantity(a.id, 'Ruby') : 0;
        const resourceB = userResourceB ? this.getResourceQuantity(b.id, 'Ruby') : 0;
    
        console.log(`Comparing Ruby: ${resourceA} vs ${resourceB}`);
    
        return this.isRubyAsc ? resourceA - resourceB : resourceB - resourceA;
      });
    
      this.cd.detectChanges();
    }
    
    
    sortWood() {
      this.isWoodAsc = !this.isWoodAsc;
    
      console.log('Sorting Wood:', this.isWoodAsc);
    
      this.users = [...this.users].sort((a, b) => {
        const userResourceA = this.selectedUserResources.find(userRes => userRes.userId === a.id);
        const userResourceB = this.selectedUserResources.find(userRes => userRes.userId === b.id);
    
        const resourceA = userResourceA ? this.getResourceQuantity(a.id, 'madera') : 0;
        const resourceB = userResourceB ? this.getResourceQuantity(b.id, 'madera') : 0;
    
        console.log(`Comparing Wood: ${resourceA} vs ${resourceB}`);
    
        return this.isWoodAsc ? resourceA - resourceB : resourceB - resourceA;
      });
    
      this.cd.detectChanges();
    }
    
    
    sortRoyalGold() {
      this.isRoyalGoldAsc = !this.isRoyalGoldAsc;
    
      // Debugging logs
      console.log('Sorting Royal Gold:', this.isRoyalGoldAsc);
    
      this.users = [...this.users].sort((a, b) => {
        const balanceA = parseFloat(a.balance_royal_gold);
        const balanceB = parseFloat(b.balance_royal_gold);
    
        console.log(`Comparing: ${balanceA} vs ${balanceB}`); // Debugging log
    
        return this.isRoyalGoldAsc ? balanceA - balanceB : balanceB - balanceA;
      });
    
      // Trigger change detection
      this.cd.detectChanges();
    }
    
    sortSilver() {
      this.isSilverAsc = !this.isSilverAsc;
    
      // Debugging logs
      console.log('Sorting Silver:', this.isSilverAsc);
    
      this.users = [...this.users].sort((a, b) => {
        const balanceA = parseFloat(a.balance_silver);
        const balanceB = parseFloat(b.balance_silver);
    
        console.log(`Comparing: ${balanceA} vs ${balanceB}`); // Debugging log
    
        return this.isSilverAsc ? balanceA - balanceB : balanceB - balanceA;
      });
    
      // Trigger change detection
      this.cd.detectChanges();
    }
    
  editResource():void{
    this.isEditResourcesDialogVisible=true;
  }
    loadResources(): void {
      this.resourcesService.getAllResources().subscribe(
        (data) => {
          this.resources = data;
        },
        (error) => {
          console.error('Error loading resources', error);
        }
      );
    }

    loadLands(): void {
      this.landsService.getAllLands().subscribe(
        (data) => {
          this.lands = data;
          console.log('Lands loaded:', this.lands); // Verificar los datos cargados
          this.zones = [...new Set(this.lands.map(land => land.zone))]; // Cargar zonas únicas
        },
        (error) => {
          console.error('Error loading lands', error);
        }
      );
    }
    

    showAddResourceDialog(user: any): void {
      this.selectedUser = user;
      this.isAddResourceDialogVisible = true;
    }

    showAddLandDialog(user: any): void {
      this.selectedUser = user;
      this.isAddLandDialogVisible = true;
    }

    showUserDetails(user: any): void {
      this.selectedUser = user;
      this.loadUserResources(user.id);
      this.loadUserLands(user.id);
      this.isUserDetailsVisible = true;
      document.body.classList.add('modal-open');
    }

    loadUserResources(userId: number): void {
      this.resourcesService.getResourcesByUser(userId).subscribe(
        (userResources) => {
         this.UserResources=userResources
         console.log(this.UserResources)
          this.resourcesService.getAllResources().subscribe((allResources: Resource[]) => {
            this.selectedUserResources = allResources.map((resource: Resource) => {
              // Buscar el recurso de usuario correspondiente
              const userResource = userResources.find(ur => ur.id === resource.id);
              
              return {
                ...resource,
                quantity: userResource ? userResource.quantity : 0, // Asignar cantidad o 0
                user_resource_id: userResource ? userResource.user_resource_id : null // Asignar user_resource_id si existe
              };
            });
          });
          
        },
        (error) => {
          console.error('Error loading user resources', error);
        }
      );
    }
    loadResourcesForUsers(users: User[]): void {
      const resourceRequests = users.map(user => 
        this.resourcesService.getResourcesByUser(user.id).pipe(
          // Catch error for each user and return an empty array if 404 occurs
          catchError((error: HttpErrorResponse) => {
            console.error(`Error fetching resources for user ${user.id}: ${error.message}`);
            // Return an empty array or a structure with default resources
            return of([]); // Return empty array if no resources are found
          })
        )
      );
    
      forkJoin(resourceRequests).subscribe(
        (resourcesArray) => {
          this.UserResources = users.map((user, index) => ({
            userId: user.id,
            resources: resourcesArray[index] // Each user's resources
          }));
    
          this.resourcesService.getAllResources().subscribe((allResources: Resource[]) => {
            this.selectedUserResources = this.UserResources.map(userResource => {
              return {
                userId: userResource.userId,
                resources: allResources.map((resource: Resource) => {
                  // Find the user's specific resource or default to zero quantity
                  const userSpecificResource = userResource.resources.find((ur: Resource) => ur.id === resource.id);
                  return {
                    ...resource,
                    quantity: userSpecificResource ? userSpecificResource.quantity : 0,
                    user_resource_id: userSpecificResource ? userSpecificResource.user_resource_id : null
                  };
                })
              };
            });
          });
        },
        (error) => {
          console.error('Error loading user resources', error);
        }
      );
    }
    getResourceQuantity(userId: number, resourceName: string): number {
      const userResource = this.selectedUserResources.find(userRes => userRes.userId === userId);
      if (userResource) {
         const resource = userResource.resources.find((resource: Resource) => resource.name === resourceName);
         return resource ? resource.quantity : 0;
      }
      return 0;
   }
   
    
    
    
    onSelectZone(zone: string): void {
      this.selectedZone = zone.toLowerCase();
      this.selectedLevel = null;
      this.levels = [...new Set(this.lands.filter(land => land.zone === this.selectedZone).map(land => land.level))].sort((a, b) => a - b);
      this.filteredLands = this.lands.filter(land => land.zone === this.selectedZone); // Asegúrate de mostrar las tierras filtradas
    }
    
    onSelectLevel(level: number): void {
      this.selectedLevel = level;
      this.filteredLands = this.lands
        .filter(land => land.zone === this.selectedZone && land.level === level)
        .sort((a, b) => a.level - b.level);
    }
    
  

    editSingleResource(resource: Resource): void {
      this.selectedResourceToEdit = { ...resource }; // Clonar el recurso para evitar cambios no deseados
      this.isEditResourcesDialogVisible = true;
    }
    
    saveUpdatedResource(): void {
      if (this.selectedResourceToEdit) {
        const { user_resource_id, quantity } = this.selectedResourceToEdit;
        const userId = this.selectedUser.id;
      
        if (user_resource_id) {
          // Verificar si el valor de cantidad ha cambiado
          console.log('Cantidad antes de guardar:', quantity);
          console.log(this.selectedResourceToEdit);
      
          this.resourcesService.updateUserResource(user_resource_id, {
            user_id: userId,
            quantity: quantity // Asegurarse de que esta cantidad es la correcta
          }).subscribe(
            () => {
              console.log('Recurso actualizado con éxito.');
              this.isEditResourcesDialogVisible = false; // Cerrar el diálogo
              this.loadUserResources(userId); // Recargar recursos del usuario
            },
            (error) => {
              console.error('Error actualizando recurso', error);
            }
          );
        } else {
          console.error('No se encontró el user_resource_id para este recurso');
        }
      }
    }
    
    
    
    
    
    
    loadUserLands(userId: number): void {
      this.landsService.getUserLandsByUserId(userId).subscribe(
        (data) => {
          this.selectedUserLands = data;
        },
        (error) => {
          console.error('Error loading user lands', error);
        }
      );
    }

    addResourceToUser(): void {
      if (this.selectedUser && this.selectedResourceId !== null && this.resourceQuantity > 0) {
        this.resourcesService.createUserResource({
          user_id: this.selectedUser.id,
          resource_id: this.selectedResourceId,
          quantity: this.resourceQuantity
        }).subscribe(
          () => {
            this.loadUserResources(this.selectedUser.id); // Reload user's resources
            this.isAddResourceDialogVisible = false;
            this.selectedResourceId = null;
            this.resourceQuantity = 0;
          },
          (error) => {
            console.error('Error adding resource to user', error);
          }
        );
      }
    }
    getSelectedLandDetails() {
      return this.filteredLands.find(land => land.id === this.selectedLandId);
    }
    onSelectLand(land: any): void {
      this.selectedLandId = land.id; // Asigna el ID de la tierra seleccionada
      // Aquí puedes agregar lógica adicional si es necesario
    }
    addLandToUser(): void {
      if (this.selectedUser && this.selectedLandId !== null) {
        this.landsService.createUserLand({
          user_id: this.selectedUser.id,
          land_id: this.selectedLandId,
          inteligencia: this.inteligenciaTierra ? 1 : 0 // Enviar 1 si se seleccionó inteligencia
        }).subscribe(
          (response) => {
            // Verifica si la respuesta tiene un código de estado 201 pero no es un JSON válido
            if (response && response.status === 201) {
              console.log('Tierra agregada con éxito');
              this.showSuccessMessage('Tierra agregada con éxito'); // Mostrar el mensaje de éxito
              this.loadUserResources(this.selectedUser.id); // Recargar los recursos del usuario
              this.isAddLandDialogVisible = false;
              this.selectedLandId = null;
              this.inteligenciaTierra = false; // Resetear el valor
            } else {
              // En caso de que se reciban datos inválidos pero con éxito
              console.warn('Se agregó la tierra, pero la respuesta no es un JSON válido.');
            }
          },
          (error) => {
            if (error.status === 201) {
              // Manejar el error de parseo, pero sabemos que la tierra se agregó con éxito
              this.showSuccessMessage('Tierra agregada con éxito'); // Mostrar el mensaje de éxito
              this.loadUserResources(this.selectedUser.id); // Recargar los recursos del usuario
              this.isAddLandDialogVisible = false;
              this.selectedLandId = null;
              this.inteligenciaTierra = false; // Resetear el valor
            } else {
              console.error('Error agregando la tierra al usuario', error);
            }
          }
        );
      }
    }
    
    // Método para mostrar mensajes de éxito
    showSuccessMessage(message: string): void {
      // Aquí puedes implementar una notificación visual (por ejemplo, con un toast)
      alert(message); // Ejemplo básico, pero lo puedes reemplazar con un componente de notificación
    }
    

    deleteResource(resourceId: number): void {
      this.resourcesService.deleteUserResource(resourceId).subscribe(
        () => {
          this.loadUserResources(this.selectedUser.id); // Reload user's resources
        },
        (error) => {
          console.error('Error deleting resource', error);
        }
      );
    }

    deleteLand(landId: number): void {
      this.landsService.deleteUserLand(landId).subscribe(
        () => {
          this.loadUserLands(this.selectedUser.id); // Reload user's lands
      
          this.selectedLandId = null;
        },
        (error) => {
          console.error('Error deleting land', error);
        }
      );
    }

    showEditUserDialog(user: any): void {
      this.selectedUser = { ...user }; // Clonar el objeto usuario para evitar cambios no deseados
      this.isEditUserDialogVisible = true;
    }
    

    // Confirm deletion
    confirmDelete(type: 'resource' | 'land', id: number): void {
      if (type === 'resource') {
        this.deleteResource(id);
      } else {
        this.deleteLand(id);
      }
    }
    updateUser(user:any,userId: number): void {
      user.password='';
      this.userService.updateUser(userId,user).subscribe({
        next: (response) => {
          console.log('User updated successfully:', response);
          this.isEditUserDialogVisible = false;
          // Puedes agregar lógica adicional aquí, como recargar la lista de usuarios
        },
        error: (error) => {
          console.error('There was an error updating the user:', error);
          // Manejar errores aquí, como mostrar un mensaje de error en la interfaz
        }
      });
    }
  }
