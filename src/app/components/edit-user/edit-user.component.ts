import { Component, OnInit } from '@angular/core';
import { UserServiceService } from '../../services/user-service.service';
import { ResourcesService } from '../../services/resources.service';
import { WithdrawalRequestService } from '../../services/withdrawal-request.service'; 
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Time } from '@angular/common';
import { LandsService } from '../../services/lands-service.service';
import { forkJoin } from 'rxjs';
import { TokenService } from '../../services/token.service';
import { TournamentService } from '../../services/tournament.service';
import { TranslateService } from '@ngx-translate/core';
interface WithdrawalRequest {
  id: number;
  user_id: number;
  requested_amount: number;
  status: string; // 'pending', 'accepted', 'rejected', etc.
  // Agrega otras propiedades según tu modelo de datos
  response_message:string
  request_date:string
}

@Component({
  selector: 'app-edit-user',
  templateUrl: './edit-user.component.html',
  styleUrls: ['./edit-user.component.css']
})
export class EditUserComponent implements OnInit {
  userId: number = 0;
  user: any = {};
  resources: any[] = [];
  withdrawalForm!: FormGroup;
  successMessage: string | null = null;
  errorMessage: string | null = null;
  withdrawals: WithdrawalRequest[] = []; // Para almacenar el historial de retiros
  currentWithdrawal: WithdrawalRequest | undefined; // Para almacenar la solicitud de retiro actual
  showWithdrawalForm: boolean = false;
  hasPortLand: boolean = false;
  tournaments: any[] = [];
  isTournamentAvailable: boolean = false;
  currentSection: string = 'perfil';
  isLoading: boolean = false;
showConfirmationDialog = false;
  constructor(
    private userService: UserServiceService,
    private resourceService: ResourcesService,
    private withdrawalService: WithdrawalRequestService,
    private fb: FormBuilder,
    private router:Router,
    private landsService: LandsService,
    private tokenService:TokenService,
    private tournamentService: TournamentService,
    private translate: TranslateService,
  ) {  translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.userId = Number(localStorage.getItem('user_id'));
    this.loadUserDetails();
    this.loadUserResources();
    this.loadCurrentWithdrawal(); // Cargar la solicitud de retiro actual

    this.withdrawalForm = this.fb.group({
      amount: ['', [Validators.required, Validators.min(1), Validators.pattern("^[0-9]*$")]]
    });
    this.loadTournaments()
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  navigateToReferidos() {
    this.router.navigate(['/referido']); // Cambia la ruta según tu configuración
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
 
  
  onConfirmWithdrawal() {
    this.showConfirmationDialog = true;
  }
  
  confirmWithdrawal() {
    // Lógica para iniciar el retiro
    this.requestWithdrawal()
    this.showConfirmationDialog = false;
    // Aquí podrías hacer la solicitud al backend para procesar el retiro
  }
  
  cancelWithdrawal() {
    this.showConfirmationDialog = false;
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

  loadUserDetails() {
    this.userService.getUserById(this.userId).subscribe(user => {
      this.user = user;
      this.checkIfHasPortLand();
    });
  }
  toggleWithdrawalForm() {
    this.showWithdrawalForm = !this.showWithdrawalForm;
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
  
  goHome() {
    // Redirigir al usuario a la página de inicio
    this.router.navigate(['/home']); // Asegúrate de tener el Router importado y configurado
  }
  loadUserResources() {
    this.resourceService.getAllResources().subscribe((allResources: any[]) => {
      this.resourceService.getResourcesByUser(this.userId).subscribe((userResources: any[]) => {
        this.resources = allResources.map((resource: any) => {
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

  loadCurrentWithdrawal() {
    this.withdrawalService.getWithdrawalRequestsByUserId(this.userId).subscribe((withdrawals: WithdrawalRequest[]) => {
      this.withdrawals = withdrawals;
      this.currentWithdrawal = withdrawals.find((req: WithdrawalRequest) => req.status === 'pending');
    });
  }

  requestWithdrawal() {
    const amount = this.withdrawalForm.get('amount')?.value;
  
    // Verificar que la cantidad solicitada no exceda el balance actual
    if (amount > this.user.balance_royal_gold) {
      this.errorMessage = 'La cantidad solicitada excede el balance actual.';
      return;
    }
  
    // Verificar el estado de la solicitud actual
  
      this.createWithdrawalRequest(amount);
    
  }
  allowOnlyPositiveNumbers(event: KeyboardEvent): void {
    const allowedKeys = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'Backspace', 'Tab'];
    if (!allowedKeys.includes(event.key)) {
      event.preventDefault();
    }
  }
  

  createWithdrawalRequest(amount: number) {
    this.isLoading = true; // Mostrar loader
    this.withdrawalService.createWithdrawalRequest({
      user_id: this.userId,
      requested_amount: amount
    }).subscribe(() => {
      this.user.balance_royal_gold -= amount; 
      this.userService.updateUserRoyalGold(this.userId, this.user.balance_royal_gold).subscribe(() => {
        this.isLoading = false;
        this.successMessage = 'Solicitud de retiro realizada con éxito y balance actualizado.';
        this.withdrawalForm.reset();
        this.loadCurrentWithdrawal(); // Recargar la solicitud de retiro actual
      }, error => {
        this.isLoading = false;
        this.errorMessage = 'Error al actualizar el balance de royal gold.';
      });
    }, error => {
      this.isLoading = false;
      this.errorMessage = 'Error al realizar la solicitud de retiro.';
    });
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
