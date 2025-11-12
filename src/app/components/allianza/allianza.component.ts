import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AllianceService } from '../../services/alliance-service.service';
import { AllianceMinesService } from '../../services/alliance-mines.service';
import { TechnologiesService } from '../../services/technologies.service';
import { UserServiceService } from '../../services/user-service.service';
import { GameSettingsService } from '../../services/game-settings.service';
import { AllianceNewsService } from '../../services/alliance-news.service';
import { AllianceJoinRequestService } from '../../services/alliance-join-request.service';
import { PageButtonService } from '../../services/page-button.service';
import { LandsService } from '../../services/lands-service.service';
import { forkJoin } from 'rxjs';
import { TokenService } from '../../services/token.service';
import { TournamentService } from '../../services/tournament.service';
import { ResourcesService } from '../../services/resources.service';
import { TranslateService } from '@ngx-translate/core';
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
@Component({
  selector: 'app-allianza',
  templateUrl: './allianza.component.html',
  styleUrls: ['./allianza.component.css']
})
export class AllianzaComponent implements OnInit {
  alliances: any[] = [];
  selectedAlliance: any;
  userRoyalGold: number = 0;
  userId: number = 0;
  user: any = {};
  allianceCost: number = 0;
  donationCost: number = 0;
  showAlert: boolean = false;
  alertMessage: string = '';
  userAlliance: any = null;
  isLeader: boolean = false;
  isCoLeader:boolean=false;
  coLeaderExists: boolean = false; 
  newNews: string = '';
  allianceNews: any[] = [];
  showDonationModal: boolean = false;
  donationsEnabled: boolean = false; // Añadido aquí
  showConfirmDialog: boolean = false; // Para el confirm dialog
  showEnableDonationsModal = false;
  isTechnologiesEnabled: boolean = false;
isMinesEnabled: boolean = false;
showAllianceDetailsModal=false;
showEditAllianceModal = false;
showChangeNameModal: boolean = false;
nameChangeCost: number = 0;
nameChangeAllowed: boolean = false; 
aporteInvalid = false;
isTournamentAvailable: boolean = false;
hasPortLand: boolean = false;
tournaments: any[] = [];
selectedMember: number=0;
memberToExpel: number = 0 ; 
currentSection: string = 'alianza';
isLoading: boolean = false; 
selectedFrame: string = ''; // Marco seleccionado
previewImage: string | ArrayBuffer | null = null; // Para la vista previa de la imagen
frames: string[] = ['1.0.png', '1.1.png', '1.2.png','1.3.png','1.4.png', '2.0.png', '2.1.png' , '2.2.png', '2.3.png', '2.4.png ','3.0.png', '3.1.png', '3.2.png', '3.3.png', '3.4.png']; // Lista de marcos

  updatedAlliance = {
    name: '',
    aporte: 0,
    description: ''
  };
  members: any[] = []; 
  constructor(
    private allianceService: AllianceService,
    private allianceMinesService: AllianceMinesService,
    private technologiesService: TechnologiesService,
    private userService: UserServiceService,
    private gameSettingsService: GameSettingsService,
    private router: Router,
    private alliance_news: AllianceNewsService,
    private joinRequestService: AllianceJoinRequestService,
    private pageButtonService:PageButtonService,
    private landsService: LandsService,
private tokenService:TokenService,
private tournamentService: TournamentService,
private resourcesService: ResourcesService,
private translate: TranslateService,
  ) {  translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.loadAlliances();
    
    this.userId = Number(localStorage.getItem('user_id')); 
    if (this.userId) {
      this.loadUser();
      this.loadUserBalance();
      this.checkUserAlliance();
      
    }
    this.loadAllianceCost(); 
    this.loadDonationCost();
    this.fetchPageButtons();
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

  checkIfTournamentAvailable(): void {
    this.isTournamentAvailable = this.tournaments.some(tournament => tournament.status === 'open');
  }


  setCurrentSection(section: string): void {
    this.currentSection = section;
  }
  // Demote a co-leader to regular member

  loadAllianceMembers() {
    if (this.userAlliance) {
      console.log(this.userAlliance)
      this.allianceService.getAllianceMembers(this.userAlliance.id).subscribe(members => {
        
        const coLeaderExists = this.members.some(member => member.role === 'co-leader');
       
        this.coLeaderExists = coLeaderExists;
        const memberRequests = members.map((member: any) =>
         
          this.userService.getUserById(member.user_id).toPromise().then(user => ({
            ...user,
            role: member.role // Incluye el rol del miembro
          }))
          
        );
        
  
        Promise.all(memberRequests).then(users => {
          const coLeaderExists = users.some(member => member.role === 'co-leader');
       
          this.coLeaderExists = coLeaderExists;
          // Ordenar miembros colocando al líder primero
          this.members = users.sort((a, b) => {
         
            if (a.role === 'leader') return -1; // El líder primero
            if (b.role === 'leader') return 1;  // El líder primero
            return 0; // Mantener el orden original para otros roles
          });
        }).catch(error => {
          console.error('Error loading member data:', error);
        });
      });
    }
  }
  
confirmLeaveAlliance() {
  if (this.isLeader) {
    this.handleLeaderLeaving();
  } else if (this.isCoLeader) {
    this.leaveAllianceLeader(); // Co-leader just leaves without promoting anyone
  }
}

handleLeaderLeaving() {
  // Check if there's a co-leader
  const coLeader = this.members.find(member => member.role === 'co-leader');
  
  if (coLeader) {
    this.promoteToLeader(coLeader.id);
  } else {
    // No co-leader, promote the oldest member
    const oldestMember = this.members.reduce((oldest, member) => {
      return new Date(member.joined_at) < new Date(oldest.joined_at) ? member : oldest;
    });

    this.promoteToLeader(oldestMember.id);
  }

  this.leaveAllianceLeader(); // Leader leaves after promoting
}

promoteToLeader(memberId: number) {
  // Update the member role to leader
  const memberUpdate = { role: 'leader' };  // Payload to promote to leader

  this.allianceService.updateAllianceMember(this.userAlliance.id, memberId, memberUpdate).subscribe(
    () => {
      console.log('Leader promoted successfully');
      this.alertMessage = 'El miembro ha sido promovido a líder.';
      this.showAlert = true;
      setTimeout(() => this.showAlert = false, 5000);
      this.loadAllianceMembers(); // Refresh the members list
    },
    error => {
      console.error('Error promoting leader:', error);
      this.alertMessage = 'Hubo un error al promover al líder. Inténtalo de nuevo.';
      this.showAlert = true;
      setTimeout(() => this.showAlert = false, 5000);
    }
  );
}

leaveAllianceLeader() {
  // Remove the leader from the alliance
  console.log(this.userId)
  this.allianceService.deleteAllianceMember(this.userAlliance.id, this.userId).subscribe(
    () => {
      console.log('Successfully left the alliance');
      this.alertMessage = 'Has abandonado la alianza exitosamente.';
      this.showAlert = true;
      setTimeout(() => this.showAlert = false, 5000);
    },
    error => {
      console.error('Error leaving the alliance:', error);
      this.alertMessage = 'Hubo un error al intentar abandonar la alianza. Inténtalo de nuevo.';
      this.showAlert = true;
      setTimeout(() => this.showAlert = false, 5000);
    }
  );
}


  fetchPageButtons() {
    this.pageButtonService.getAllButtons().subscribe((buttons: PageButton[]) => {
     
      this.isTechnologiesEnabled = buttons.find(button => button.button_name === 'tecnologias')?.is_enabled === 1;
      this.isMinesEnabled = buttons.find(button => button.button_name === 'minas')?.is_enabled === 1;
    });
  }
  goToHome() {
    this.router.navigate(['/home']);
  }
  leaveAlliance(): void {
    this.showConfirmDialog = true; // Mostrar el diálogo de confirmación
  }

  onLeaveAllianceConfirm(confirmed: boolean): void {
    this.showConfirmDialog = false; // Ocultar el diálogo de confirmación
    if (confirmed) {
      this.allianceService.deleteAllianceMember(this.userAlliance.id, this.userId).subscribe(() => {
        this.alertMessage = 'Has abandonado la alianza exitosamente.';
        this.showAlert = true;
        setTimeout(() => this.showAlert = false, 5000);

        // Almacenar la fecha actual como fecha de abandono
        localStorage.setItem('alliance_leave_date', new Date().toISOString());

        // Reiniciar los datos de la alianza del usuario
        this.userAlliance = null;
        this.isLeader = false;
      }, error => {
        console.error('Error al abandonar la alianza:', error);
        this.alertMessage = 'Hubo un error al intentar abandonar la alianza. Inténtalo de nuevo más tarde.';
        this.showAlert = true;
        setTimeout(() => this.showAlert = false, 5000);
      });
    }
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
  requestJoinAlliance(allianceId: number): void {
    this.isLoading=true
    const leaveDate = localStorage.getItem('alliance_leave_date');
  
    if (leaveDate) {
      // Obtener el valor de espera definido por el administrador
      this.gameSettingsService.getSettingByName('espera alianza').subscribe(
        (esperaAlliance: number) => {
          const leaveDateTime = new Date(leaveDate).getTime();
          const currentDateTime = new Date().getTime();
  
          // Convertir el valor de espera (minutos) a milisegundos
          const esperaMillis = esperaAlliance * 60 * 1000;
  
          // Calcular si ha pasado el tiempo de espera
          if (currentDateTime - leaveDateTime < esperaMillis) {
            const tiempoRestante = Math.ceil((esperaMillis - (currentDateTime - leaveDateTime)) / 60000);
            this.alertMessage = `No puedes unirte a otra alianza hasta que pase el tiempo de espera (${tiempoRestante} minutos ).`;
            this.showAlert = true;
            setTimeout(() => this.showAlert = false, 5000);
            this.isLoading=false
            return;
          }
  
          // Verificar si el usuario ya tiene una solicitud pendiente
          this.checkJoinRequest(allianceId);
        },
        error => {
          console.error('Error obteniendo el tiempo de espera:', error);
          this.alertMessage = 'Hubo un error al verificar el tiempo de espera. Inténtalo de nuevo más tarde.';
          this.showAlert = true;
          this.isLoading=false
          setTimeout(() => this.showAlert = false, 5000);
        }
      );
    } else {
      // Si no hay leaveDate, continuar con la verificación de solicitud
      this.checkJoinRequest(allianceId);
    }
  }
  openExpelMemberConfirmDialog(memberId: number): void {
    this.showConfirmDialog = true; // Show the confirmation dialog
    this.memberToExpel = memberId; // Store the ID of the member to expel
  }
  onExpelMemberConfirm(confirmed: boolean): void {
    this.showConfirmDialog = false; // Hide the confirmation dialog
    if (confirmed) {
      // Call the service method to remove the member from the alliance
      this.allianceService.deleteAllianceMember(this.userAlliance.id, this.memberToExpel).subscribe(() => {
        this.alertMessage = 'El miembro ha sido expulsado de la alianza exitosamente.';
        this.showAlert = true;
        setTimeout(() => this.showAlert = false, 5000);
  
        // Optionally refresh the members list or update the local members array
        this.refreshMembers();
      }, error => {
        console.error('Error al expulsar al miembro:', error);
        this.alertMessage = 'Hubo un error al intentar expulsar al miembro. Inténtalo de nuevo más tarde.';
        this.showAlert = true;
        setTimeout(() => this.showAlert = false, 5000);
      });
    }
  }
  refreshMembers(): void {
    this.allianceService.getAllianceMembers(this.userAlliance.id).subscribe(members => {
      this.members = members; // Update the members list
    }, error => {
      console.error('Error al obtener miembros de la alianza:', error);
    });
  }
  checkJoinRequest(allianceId: number): void {
    this.joinRequestService.getRequestsByUserId(this.userId).subscribe(
      (response: any) => {
        if (Array.isArray(response)) {
          // Si es un array, busca la solicitud pendiente
          const solicitudPendiente = response.find((req: any) => req.alliance_id === allianceId && req.status === 'pending');
          
          if (solicitudPendiente) {
            this.alertMessage = 'Ya has enviado una solicitud para unirte a esta alianza y está pendiente.';
            this.showAlert = true;
            this.isLoading=false
            setTimeout(() => this.showAlert = false, 5000);
          } else {
            // Si no hay una solicitud pendiente, crear una nueva solicitud
            const request = {
              user_id: this.userId,
              alliance_id: allianceId
            };
            this.joinRequestService.createRequest(request).subscribe(
              response => {
                this.alertMessage = 'Tu solicitud para unirte a la alianza ha sido enviada exitosamente.';
                this.showAlert = true;
                this.isLoading=false
                setTimeout(() => this.showAlert = false, 5000);
              },
              error => {
                console.error('Error enviando la solicitud de unión:', error);
                this.alertMessage = 'Hubo un error al enviar tu solicitud. Inténtalo de nuevo más tarde.';
                this.showAlert = true;
                this.isLoading=false
                setTimeout(() => this.showAlert = false, 5000);
              }
            );
          }
        } else if (response.status === 'error') {
          // Si no se encontraron solicitudes (respuesta es un objeto con error)
          const request = {
            user_id: this.userId,
            alliance_id: allianceId
          };
          this.joinRequestService.createRequest(request).subscribe(
            response => {
              this.alertMessage = 'Tu solicitud para unirte a la alianza ha sido enviada exitosamente.';
              this.showAlert = true;
              this.isLoading=false
              setTimeout(() => this.showAlert = false, 5000);
            },
            error => {
              console.error('Error enviando la solicitud de unión:', error);
              this.alertMessage = 'Hubo un error al enviar tu solicitud. Inténtalo de nuevo más tarde.';
              this.showAlert = true;
              this.isLoading=false
              setTimeout(() => this.showAlert = false, 5000);
            }
          );
        }
      },
      error => {
        console.error('Error obteniendo solicitudes de unión:', error);
        this.alertMessage = 'Hubo un error al verificar tus solicitudes. Inténtalo de nuevo más tarde.';
        this.showAlert = true;
        this.isLoading=false
        setTimeout(() => this.showAlert = false, 5000);
      }
    );
  }
  
  
  
  

  loadAlliances(): void {
    this.allianceService.getAlliances().subscribe((data: any[]) => {
      this.alliances = this.shuffleArray(data);
      console.log(this.alliances)
    });
    
  }

  shuffleArray(array: any[]): any[] {
    return array.sort(() => Math.random() - 0.5);
  }

  viewMore(allianceId: number): void {
    this.allianceService.getAllianceById(allianceId).subscribe(alliance => {
      this.selectedAlliance = alliance;
      
      // Cargar minas y tecnologías
      this.allianceMinesService.getMinesByAllianceId(allianceId).subscribe(mines => {
        this.selectedAlliance.mines = mines;
      });
      this.technologiesService.getAllianceTechnologies(allianceId).subscribe(technologies => {
        this.selectedAlliance.technologies = technologies;
      });
      
      // Mostrar el modal
      this.showAllianceDetailsModal = true; // Controlar la visibilidad del modal
    });
  }
  
  loadAllianceCost(): void {
    this.gameSettingsService.getSettingByName('precio allianza').subscribe(cost => {
      this.allianceCost = parseFloat(cost);
    });
  }

  loadDonationCost(): void {
    this.gameSettingsService.getSettingByName('precio aporte').subscribe(cost => {
      this.donationCost = parseFloat(cost);
    });
  }

  closeModal() {
    this.selectedAlliance = null;
  }

  loadUserBalance() {
    this.userService.getUserById(this.userId).subscribe(user => {
      this.user=user
    });
  }

  checkUserAlliance() {
    this.allianceService.getAllianceByUserId(this.userId).subscribe(alliance => {
      if (alliance) {
        this.userAlliance = alliance;
        this.isLeader = this.userAlliance.role === 'leader';
        this.isCoLeader=this.userAlliance.role==='co-leader'
        this.donationsEnabled = this.userAlliance.donations_unlocked === 1; // Actualiza donationsEnabled
        
         // Llamar a loadAllianceMembers aquí
      this.loadAllianceMembers();
        // Check if a co-leader exists
      
        this.alliance_news.getNewsByAlliance(this.userAlliance.id).subscribe(news => {
          this.allianceNews = news;
        }, error => {
          console.error('Error fetching alliance news:', error);
        });
      }
    }, error => {
      console.error('Error fetching user alliance:', error);
    });
  
  }

  createAlliance(): void {
    if (this.user.balance_silver < this.allianceCost) {
      this.alertMessage = `No tienes suficiente dinero para crear una alianza. El costo es ${this.allianceCost} Silver Coins.`;
      this.showAlert = true;
      setTimeout(() => this.showAlert = false, 5000);
      return;
    } else {
      this.router.navigate(['/crear-allianza']);
    }
  }

  manageAlliance(): void {
    if (this.userAlliance && this.isLeader) {
      if (this.userAlliance.donations_unlocked) {
        // Hacer aportes
        // Implementar lógica para hacer aportes
      } else {
        // Mostrar el modal de habilitación de aportes
        this.showDonationModal = true;
      }
    }
  }
  manageRequest(): void {
    if (this.userAlliance) {
      this.router.navigate(['/manage-request', this.userAlliance.id]);
    }
  }
  designarCoLider(memberId: number): void {
    if (!this.userAlliance || !this.isLeader) return; // Verificar que el usuario sea el líder
  
    const memberUpdate = {
      role: 'co-leader' // Asignar el rol de co-líder
    };
  
    this.allianceService.updateAllianceMember(this.userAlliance.id, memberId, memberUpdate).subscribe(
      () => {
        this.alertMessage = 'Miembro designado como co-líder exitosamente.';
        this.showAlert = true;
        setTimeout(() => this.showAlert = false, 5000);
        this.loadAllianceMembers(); // Actualizar la lista de miembros
      },
      error => {
        console.error('Error al designar co-líder:', error);
        this.alertMessage = 'Hubo un error al intentar designar al co-líder. Inténtalo de nuevo más tarde.';
        this.showAlert = true;
        setTimeout(() => this.showAlert = false, 5000);
      }
    );
  }
  
  // Método para quitar el rol de co-líder
  quitarCoLider(memberId: number): void {
    if (!this.userAlliance || !this.isLeader) return; // Verificar que el usuario sea el líder
  
    const memberUpdate = {
      role: 'member' // Revertir a rol de miembro
    };
  
    this.allianceService.updateAllianceMember(this.userAlliance.id, memberId, memberUpdate).subscribe(
      () => {
        this.alertMessage = 'Co-líder removido exitosamente.';
        this.showAlert = true;
        setTimeout(() => this.showAlert = false, 5000);
        this.loadAllianceMembers(); // Actualizar la lista de miembros
      },
      error => {
        console.error('Error al quitar co-líder:', error);
        this.alertMessage = 'Hubo un error al intentar quitar al co-líder. Inténtalo de nuevo más tarde.';
        this.showAlert = true;
        setTimeout(() => this.showAlert = false, 5000);
      }
    );
  }
  
  enableDonations(): void {
    if (this.userAlliance.balance_silver_coin < this.donationCost) {
      this.alertMessage = `No tienes suficiente Silver Coins para habilitar los aportes. El costo es ${this.donationCost}.`;
      this.showAlert = true;
      setTimeout(() => this.showAlert = false, 5000);
      return;
    }

    // Realizar la habilitación de aportes
    this.allianceService.updateAlliance(this.userAlliance.id, {
      donations_unlocked: 1,
      balance_silver_coin: this.userAlliance.balance_silver_coin - this.donationCost,
      balance_royal_gold:this.userAlliance.balance_royal_gold,
      name:this.userAlliance.name,
      description:this.userAlliance.description,
      aporte:this.userAlliance.aporte
    }).subscribe(() => {
      this.userAlliance.donations_unlocked = 1;
      this.userAlliance.balance_silver_coin -= this.donationCost;
      this.alertMessage = `Los aportes han sido habilitados exitosamente.`;
      this.showAlert = true;
      setTimeout(() => this.showAlert = false, 2000);
      window.location.reload(); // Recargar la página
      this.showDonationModal = false; // Ocultar el modal
    }, error => {
      console.error('Error habilitando aportes:', error);
      this.alertMessage = `Hubo un error al habilitar los aportes.`;
      this.showAlert = true;
      setTimeout(() => this.showAlert = false, 2000);
    });
  }
  irACuartelDeAlianza() {
    this.router.navigate(['/cuartel-alianza']); // Cambia '/ruta-del-cuartel' por la ruta real de tu cuartel de alianza.
}
  goToDonationComponent() {
    console.log('showDonationModal antes de cambiar:', this.showDonationModal); // Agrega esta línea
    if (this.donationsEnabled) {
      this.showDonationModal = true;
      console.log('showDonationModal cambiado a:', this.showDonationModal); // Agrega esta línea
    } else {
      this.alertMessage = 'Los aportes no están habilitados en esta alianza.';
      this.showAlert = true;
      setTimeout(() => this.showAlert = false, 5000);
    }
  }
  // Abrir modal para habilitar aportes
  openEnableDonationsModal() {
    this.showEnableDonationsModal = true;
  }

  // Cerrar modal para habilitar aportes
  closeEnableDonationsModal() {
    this.showEnableDonationsModal = false;
  }

  onDonationComplete() {
    this.showDonationModal = false;
    this.alertMessage = 'La donación se ha realizado con éxito.';
    this.showAlert = true;
    setTimeout(() => this.showAlert = false, 5000);
    // Aquí puedes recargar los datos del usuario o de la alianza si es necesario
    this.loadUserBalance(); // Por ejemplo, para actualizar el balance del usuario
    this.checkUserAlliance(); // Recargar datos de la alianza
  }  
  DonationCancel(){
    this.showDonationModal = false;
  }
  manageMines(): void {
    this.router.navigate(['/manage-mines']);
  }
  
  manageTechnologies(): void {
    this.router.navigate(['/manage-techonologies']);
  }

  addNews() {
    if (this.newNews.trim() && this.userAlliance) {
      const newNewsItem = {
        alliance_id: this.userAlliance.id,
        message: this.newNews
      };

      this.alliance_news.createNews(newNewsItem).subscribe(() => {
        this.allianceNews.push(newNewsItem);
        this.newNews = ''; // Limpiar el campo
      });
    }
  }

  deleteNews(newsId: number) {
    this.alliance_news.deleteNews(newsId).subscribe(() => {
      this.allianceNews = this.allianceNews.filter(news => news.id !== newsId);
    });
  }
  openEditAllianceModal() {
    this.updatedAlliance = { ...this.userAlliance }; 
    this.updatedAlliance.aporte=this.updatedAlliance.aporte *100
    this.showEditAllianceModal = true;
  }

  closeEditAllianceModal() {
    this.showEditAllianceModal = false;
    
  }
  validateAporte() {
    const aporte = this.updatedAlliance.aporte;

  if (aporte < 0 || aporte > 100 || isNaN(aporte)) {
      this.aporteInvalid = true;
    } 
    
  else {
      
  this.aporteInvalid = false;
    }
  }
  selectFrame(frame: string): void {
    this.selectedFrame = frame; // Asignar el marco seleccionado
  }

  onImageSelected(event: any): void {
  const file: File = event.target.files[0];
  
  // Verificar si hay un archivo seleccionado
  if (!file) {
    this.showMessage('No se ha seleccionado ningún archivo', 'error');
    return;
  }

  // Validar el tipo de archivo
  const validTypes = ['image/png', 'image/jpeg'];
  if (!validTypes.includes(file.type)) {
    this.showMessage('Solo se permiten archivos PNG o JPG', 'error');
    return;
  }

  // Si la validación pasa, puedes continuar con el procesamiento de la imagen
  const reader = new FileReader();
  reader.onload = () => {
    this.previewImage = reader.result; // Guardar la imagen cargada
  };
  reader.readAsDataURL(file); // Convertir la imagen a base64 para previsualizarla o enviarla al backend
}
showMessage(message: string, type: string): void {
  // Aquí puedes manejar la forma de mostrar el mensaje
  // Puedes mostrarlo en una alerta, o si tienes un sistema de notificaciones, usarlo.
  if (type === 'success') {
    console.log(`✔️ Success: ${message}`);
    // Alternativamente, puedes usar algo como alert(message);
  } else if (type === 'error') {
    console.log(`❌ Error: ${message}`);
    // Alternativamente, puedes usar alert(message);
  } else {
    console.log(`ℹ️ Info: ${message}`);
  }
}
  saveAllianceChanges() {
    this.isLoading = true;
    if (this.aporteInvalid) {
      alert('El aporte debe ser un número entre 0 y 100.');
      this.isLoading = false;
      return;
    }
   
    const modifiedAlliance = {
      name: this.updatedAlliance.name || this.userAlliance.name,
      aporte: this.updatedAlliance.aporte / 100 || this.userAlliance.aporte / 100,
      description: this.updatedAlliance.description || this.userAlliance.description,
      balance_silver_coin: this.userAlliance.balance_silver_coin,
      balance_royal_gold:this.userAlliance.balance_royal_gold,
      donations_unlocked: this.userAlliance.donations_unlocked,
      
      marcos: this.selectedFrame, // Guardar el marco seleccionado
      imagen: this.previewImage // Guardar la nueva imagen
    };
console.log(modifiedAlliance)
    // Llamada al servicio para guardar los cambios
    this.allianceService.updateAlliance(this.userAlliance.id, modifiedAlliance).subscribe(response => {
      this.userAlliance = response; // Actualiza la alianza con los datos modificados
      this.isLoading = false;
      this.router.navigate(['/home']); // Redirigir después de guardar
      this.closeEditAllianceModal(); // Cerrar el modal
    }, error => {
      this.isLoading = false;
      console.error('Error al actualizar la alianza', error);
    });
  }
  
  openChangeNameModal() {
    // Llamar al servicio para obtener el costo del cambio de nombre
    this.gameSettingsService.getSettingByName('nombre alianza').subscribe((cost: number) => {
      this.nameChangeCost = cost;
      this.showChangeNameModal = true; // Mostrar el modal
    });
  }
  
  closeChangeNameModal() {
    this.showChangeNameModal = false;
  }
  
 confirmNameChange() {
    const allianceBalance = parseFloat(this.userAlliance.balance_royal_gold);
    const nameChangeCost = this.nameChangeCost;

    // Verificar si el balance de la alianza es suficiente
    const allianceHasEnoughCoins = allianceBalance >= nameChangeCost;
  
    if (!allianceHasEnoughCoins) {
      alert('La alianza no tiene suficientes Royal Golds para cambiar el nombre.');
      this.closeChangeNameModal();
      return;
    }
  
    // Actualizar el balance de Royal Gold en los datos de la alianza
    const updatedAllianceData = {
      ...this.userAlliance, // Mantener todos los datos de la alianza
      balance_royal_gold: (allianceBalance - nameChangeCost).toFixed(2) // Actualizar y redondear balance a 2 decimales
    };
  
    // Llamar al servicio para actualizar la alianza con el nuevo balance
    this.allianceService.updateAlliance(this.userAlliance.id, updatedAllianceData).subscribe(
      (response) => {
        // Permitir el cambio de nombre solo si la actualización es exitosa
        this.nameChangeAllowed = true;
        // Actualizar el balance localmente con precisión decimal
        this.userAlliance.balance_royal_gold = parseFloat(updatedAllianceData.balance_royal_gold);
        this.closeChangeNameModal();
      },
      (error) => {
        alert('Error al actualizar el saldo de Royal Gold de la alianza.');
        console.error('Error al actualizar la alianza:', error);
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
}

