import { Component, OnInit } from '@angular/core';
import { TournamentService,Tournament } from '../../services/tournament.service';
import { Router } from '@angular/router';
import { UserServiceService } from '../../services/user-service.service';
import { ResourcesService } from '../../services/resources.service';
import { LandsService } from '../../services/lands-service.service';
import { forkJoin } from 'rxjs';
import { TokenService } from '../../services/token.service';
interface Resource {
  id: number;
  name: string;
  image: string;
  quantity: number;
}
@Component({
  selector: 'app-tournament',
  templateUrl: './tournament.component.html',
  styleUrls: ['./tournament.component.css']
})
export class TournamentComponent implements OnInit {
  tournaments: Tournament[] = [];
  user: any;
  hasPortLand: boolean = false;
  loading: boolean = false; // Variable para controlar el estado de carga
  isTournamentAvailable: boolean = false;
  currentSection: string = 'torneo';
  constructor(

    private tournamentService: TournamentService,
    private userService: UserServiceService,
    private resourseService:ResourcesService,
    private landsService: LandsService,
    private tokenService:TokenService,
    private router:Router
  ) {}

  ngOnInit(): void {
    // Obtener ID del usuario desde localStorage
    const userId = localStorage.getItem('user_id');
    if (userId) {
      this.userService.getUserById(+userId).subscribe(user => {
        this.user = user;
        this.loadUserResources();
        this.loadTournaments();
        this.checkIfHasPortLand();
      });
    }
  }
  goToTournament(): void {
    // Redirigir al componente de torneos
    // Aquí puedes usar router.navigate si deseas navegar programáticamente
    this.router.navigate(['/tournament']);
  }

  loadUserResources() {
    this.resourseService.getAllResources().subscribe((allResources: Resource[]) => {
      this.resourseService.getResourcesByUser(this.user.id).subscribe((userResources: Resource[]) => {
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
  loadTournaments(): void {
    this.tournamentService.getAllTournaments().subscribe(tournaments => {
      this.tournaments = tournaments.filter(tournament => tournament.status === 'open');
  
      // Verificar torneos con estado 'in_progress' y redirigir
      const inProgressTournaments = tournaments.filter(tournament => tournament.status === 'in_progress');
      if (inProgressTournaments.length > 0) {
        // Aquí, redirigimos al primer torneo en progreso, puedes modificar esto si necesitas lógica diferente
        this.router.navigate([`/tournament-battle/${inProgressTournaments[0].id}`]);
      }
    });
  }
  
  logout() {
    localStorage.removeItem('user_id');
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
  canRegister(tournament: Tournament): boolean {
    const currentParticipants = tournament.current_participants ?? 0; // Si es undefined, toma el valor 0
    return this.user.balance_silver >= tournament.price && currentParticipants < tournament.participants_limit;
  }
  

  register(tournament: Tournament): void {
    if (this.canRegister(tournament)) {
        if (this.user.balance_silver >= tournament.price) {
            this.loading = true; // Activar carga

            this.tournamentService.addParticipant({
                tournament_id: tournament.id!,
                user_id: this.user.id
            }).subscribe(
                () => {
                    // Update user's balance
                    this.user.balance_silver -= tournament.price;
                    // Reload tournaments
                    this.loadTournaments();
                    // Display success notification
                    this.showNotification('¡Te has inscrito con éxito en el torneo!', 'success');
                },
                (error) => {
                    const errorMessage = error?.error?.message || 'Error desconocido al inscribirse en el torneo';
                    this.showNotification(errorMessage, 'error');
                    this.loading = false;   
                },
                () => {
                    this.loading = false; // Desactivar carga al finalizar
                }
            );
        } else {
            this.showNotification('No tienes suficientes monedas de plata para inscribirte.', 'error');
            this.loading = false; 
        }
    } else {
        this.showNotification('No puedes inscribirte en este torneo.', 'error');
        this.loading = false; 
    }
}

  showNotification(message: string, type: 'success' | 'error'): void {
    const notificationContainer = document.querySelector('.notification-container');
    if (!notificationContainer) return; // Asegúrate de que el contenedor exista

    const notification = document.createElement('div');
    notification.className = `mb-2 px-4 py-2 rounded-lg shadow-lg text-white ${type === 'success' ? 'bg-green-500' : 'bg-red-500'} transition duration-300 ease-in-out`;
    notification.innerText = message;

    notificationContainer.appendChild(notification);

    // Ocultar y eliminar la notificación después de 3 segundos
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
            notificationContainer.removeChild(notification);
        }, 300);
    }, 3000);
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
