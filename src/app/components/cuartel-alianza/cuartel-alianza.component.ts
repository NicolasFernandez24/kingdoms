import { Component, OnInit } from '@angular/core';
import { SoldadosAlianzaService } from '../../services/soldados-alianza.service';
import { AllianceService } from '../../services/alliance-service.service';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { SoldadosService } from '../../services/soldados-service.service';
import { forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { TecnologiaCombateService } from '../../services/tecnologia-combate.service';
import { Observable } from 'rxjs';
import { ChangeDetectorRef } from '@angular/core';
import { LandsService } from '../../services/lands-service.service';
import { TournamentService } from '../../services/tournament.service';
import { TokenService } from '../../services/token.service';
import { TranslateService } from '@ngx-translate/core';
interface Soldado {
  id: number;
  tipo: string;
  vida: number;
  fuerza: number;
  precio: string;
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
}
export interface BeneficioTecnologia {
  ataque: number;
  vida: number;
}

@Component({
  selector: 'app-cuartel-alianza',
  templateUrl: './cuartel-alianza.component.html',
  styleUrls: ['./cuartel-alianza.component.css']
})
export class CuartelAlianzaComponent implements OnInit {
  userId: number=0;
  alianza: any;
  soldados:any[] = []; 
  mensaje: string = '';
  esLider: boolean = false;
  esCoLider:boolean=false;
  hasSoldiers: boolean = false;
  soldadosData: any[] = [];
  tecnologiasCombate: TecnologiaCombate[] = [];
  tecnologiasAlianza: any[] = [];
  isModalOpen: boolean = false;
  selectedTecnologia: TecnologiaCombate | null = null;
  nextLevel: NivelTecnologia | null = null;
  currentLevel: NivelTecnologia | null = null;
  isLoading = false; 
  mensajeExito = ''; // Variable para almacenar el mensaje de éxito
mostrarExito = false; 
isMaxLevel=false;
hasPortLand: boolean = false;
tournaments: any[] = [];
isTournamentAvailable: boolean = false;
currentSection: string = 'alianza';
  constructor(
    private soldadosAlianzaService: SoldadosAlianzaService,
    private allianceService: AllianceService,
    private router :Router,
    private soldadosService:SoldadosService,
    private tecnologiaCombateService:TecnologiaCombateService,
    private cdr: ChangeDetectorRef,
    private landsService: LandsService,
    private tokenService:TokenService,
    private tournamentService: TournamentService,
    private translate: TranslateService,
  ) {  translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.userId = Number(localStorage.getItem('user_id'));
    console.log(this.userId)
    if (this.userId) {
      this.obtenerAlianzaUsuario();
      this.checkIfHasPortLand();
    } else {
      this.mensaje = 'No se ha encontrado un usuario válido.';
    }
    
   
    this.loadTournaments()
  }
  goToTutorial(): void {
    window.open('https://bylotuz.gitbook.io/kingdoms/', '_blank'); // Cambia la URL por la correcta
  }
  
  goToComprarGold(): void {
    window.open('https://bylotuz.org/medieval-shop/', '_blank'); // Cambia la URL por la correcta
  }
  
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  // Función para redirigir a la página de Ranking
  goToRanking(): void {
    this.router.navigate(['/ranking']);
  }
  checkIfHasPortLand() {
    this.landsService.getUserLandsByUserId(this.userId).subscribe({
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

  obtenerAlianzaUsuario() {
    this.allianceService.getAllianceByUserId(this.userId).subscribe(
      (data) => {
        console.log(data)
        if (data ) {
          this.alianza = data;
          this.esLider = data.role === 'leader';
          this.esCoLider = data.role === 'co-leader';
          if (this.esLider || this.esCoLider) {
            this.obtenerSoldadosAlianza(this.alianza.id);
          }
          this.loadTecnologiasUsuario();
          this.loadTecnologiasCombate();
        } else {
          this.mensaje = 'No perteneces a ninguna alianza.';
        }
      },
      (error) => {
        this.mensaje = 'Error al obtener la alianza del usuario.';
      }
    );
  }
    // Navegar a la ruta para comprar soldados
    comprarSoldados() {
      this.router.navigate(['/comprar_soldados-alianza']);
    }
    usuarioPoseeTecnologia(tecnologia: any): boolean {
      return this.tecnologiasAlianza.some(tecn => tecn.tecnologia_combate_id === tecnologia.id);
    }
    obtenerSoldadosAlianza(alianzaId: number) {
      this.soldadosAlianzaService.getSoldadosAlianza(alianzaId).subscribe(userSoldados => {
        if (userSoldados && userSoldados.length > 0) {
          this.hasSoldiers = true;
          this.loadSoldadosDetails(userSoldados);
          console.log(this.soldadosData)
        } else {
          this.hasSoldiers = false;
          this.mensaje = 'Esta alianza no posee soldados.';
        }
      }, error => {
        this.mensaje = 'Error al obtener los soldados de la alianza.';
      });
    }
  
  
    loadSoldadosDetails(userSoldados: any[]) {
      userSoldados.forEach(userSoldado => {
        this.soldadosService.getSoldadoById(userSoldado.soldado_id).subscribe((soldados: Soldado[]) => {
          const soldado = soldados.find((s: Soldado) => s.id === userSoldado.soldado_id);
          if (soldado) {
            // Agrega los detalles del soldado a soldadosData
            this.getBeneficioTecnologia(soldado.tipo).subscribe((beneficios: BeneficioTecnologia) => {
              const ataqueMejorado = Number(soldado.fuerza) + Number(beneficios.ataque);
              const vidaMejorada = Number(soldado.vida) + Number(beneficios.vida);
    
              // Establecer propiedades para verificar tecnologías
              const tieneTecnologiaFuerza = Number(beneficios.ataque) > 0; // o cualquier otra lógica que determines
              const tieneTecnologiaVida = Number(beneficios.vida) > 0; // o cualquier otra lógica que determines
    
              // Añadir todos los datos, incluyendo los beneficios de la tecnología, a soldadosData
              this.soldadosData.push({
                tipo: soldado.tipo,
                fuerza: ataqueMejorado, // Usa el ataque mejorado
                vida: vidaMejorada, // Usa la vida mejorada
                cantidad: userSoldado.cantidad,
                imagen: `assets/images/${soldado.tipo}.gif`,
                tieneTecnologiaFuerza: tieneTecnologiaFuerza, // Añadir esta propiedad
                tieneTecnologiaVida: tieneTecnologiaVida // Añadir esta propiedad
              });
            });
          }
        });
      });
    }
    getBeneficioTecnologia(tipoSoldado: string): Observable<BeneficioTecnologia> {
      return this.tecnologiaCombateService.getTecnologiaBeneficioAlianza(this.alianza.id, tipoSoldado).pipe(
        catchError(err => {
          console.error('Error al obtener el beneficio de tecnología:', err);
          return of({ ataque: 0, vida: 0 }); // Devuelve 0 en caso de error
        })
      );
    }
    
    
    
  
    loadTecnologiasCombate() {
      this.tecnologiaCombateService.getAllTecnologias().subscribe((tecnologias: TecnologiaCombate[]) => {
        
        this.tecnologiasCombate = tecnologias.map(tecnologia => {
       
          const tecnologiaUsuario = this.tecnologiasAlianza.find(tecn => tecn.tecnologia_combate_id === tecnologia.id);
          let precioNivel1 = 'Sin precio';
          let beneficioNivel1 = 'Sin beneficio';
          let nivelActual = 0;
    
          if (tecnologiaUsuario) {
            precioNivel1 = tecnologiaUsuario.precio;
            beneficioNivel1 = tecnologiaUsuario.beneficio;
            nivelActual = tecnologiaUsuario.level;
          } else {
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
            nivelActual
          };
        });
        console.log(this.tecnologiasCombate)
      });
    }
    
  
    loadTecnologiasUsuario() {
      console.log(this.alianza)
      this.tecnologiaCombateService.getTecnologiasByAlianzaId(this.alianza.id).subscribe(tecnologias => {
        this.tecnologiasAlianza = tecnologias;
       
      });
    }
  
    comprarTecnologia(tecnologia: any): void {
  
      const balanceSilver = parseFloat(this.alianza.balance_silver_coin);
      const precioTecnologia = parseFloat(tecnologia.precioNivel1);
    
      if (balanceSilver < precioTecnologia) {
        alert('No tienes suficientes Silver Coins para comprar esta tecnología.');
        return;
      }
    
      // Mostrar pantalla de carga
      this.isLoading = true;
    
      const tecnologiaUser = {
        alianza_id: this.alianza.id,
        tecnologia_combate_id: tecnologia.id,
        beneficio: tecnologia.beneficioNivel1,
        level: 1,
        precio: precioTecnologia
      };
    
      this.alianza.balance_silver_coin = (balanceSilver - precioTecnologia).toFixed(2);
    
      const updatedUser = {
        ...this.alianza,
     
        balance_silver_coin: parseFloat(this.alianza.balance_silver_coin)
      };
    
      this.allianceService.updateAlliance(this.alianza.id, updatedUser).subscribe(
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
              this.isLoading = false;
            }
          );
        },
        error => {
          console.error('Error al actualizar el saldo del usuario', error);
          this.isLoading = false;
         
        }
      );
    }
    mostrarMensajeExito(mensaje: string): void {
      this.mensajeExito = mensaje;
      this.mostrarExito = true;
    
      // Ocultar el mensaje automáticamente después de 3 segundos
      setTimeout(() => {
        this.mostrarExito = false;
      }, 3000);
    }
    openMejoraModal(tecnologia: TecnologiaCombate) {
      const tecnologiaUsuario = this.tecnologiasAlianza.find(tecn => tecn.tecnologia_combate_id === tecnologia.id);
      
      if (tecnologiaUsuario) {
        this.currentLevel = {
          level: tecnologiaUsuario.level,
          beneficio: tecnologiaUsuario.beneficio,
          precio: tecnologiaUsuario.precio
        };
    
        this.nextLevel = tecnologia.niveles?.find(nivel => nivel.level === (this.currentLevel?.level ?? 0) + 1) || null;
        this.isMaxLevel = !this.nextLevel; // Verificar si no hay próximo nivel
        this.selectedTecnologia = tecnologia;
        this.isModalOpen = true;
        this.cdr.detectChanges(); // Forzar detección de cambios
      }
    }
    
    
  
    closeModal() {
      this.isModalOpen = false; // Cerrar el modal
    }
  
    mejorarTecnologia(tecnologia: any, nuevoNivel: any) {
      const costoMejora = tecnologia.precio;
  
      if (parseFloat(this.alianza.balance_silver_coin) < parseFloat(costoMejora)) {
        alert('No tienes suficientes Silver Coins para mejorar esta tecnología.');
        return;
      }
  
      this.alianza.balance_silver_coin = (parseFloat(this.alianza.balance_silver_coin) - parseFloat(costoMejora)).toFixed(2);
  
      const tecnologiaUser = {
        alianza_id: this.alianza.id,
        tecnologia_combate_id: tecnologia.id,
        level: nuevoNivel.level,
        beneficio: nuevoNivel.beneficio,
        precio: costoMejora
      };
  
      const updatedUser = {
        ...this.alianza,
     
        balance_silver_coin: parseFloat(this.alianza.balance_silver_coin)
      };
  
      this.allianceService.updateAlliance(this.alianza.id, updatedUser).subscribe(
        updateResponse => {
          console.log('Saldo de usuario actualizado', updateResponse);
  
          this.tecnologiaCombateService.updateTecnologiaUser(tecnologiaUser).subscribe(
            response => {
              console.log('Tecnología mejorada con éxito', response);
              alert(`Has mejorado la tecnología ${tecnologia.nombre} al nivel ${nuevoNivel.level}`);
            },
            error => {
              console.error('Error al mejorar la tecnología', error);
            }
          );
        },
        error => {
          console.error('Error al actualizar el saldo del usuario', error);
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
 

  sellResources() {
    if (!this.hasPortLand) {
      alert('Debes tener una land tipo Port para vender recursos.');
    } else {
      
      
  const token = this.tokenService.generateRouteToken('/sell-resources');
      this.router.navigate(['/token', token]); // Navegar usando el token
    }
  }
      }
    
    
  
  
  
    
    
    

