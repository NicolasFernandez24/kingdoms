import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TournamentService, Participant } from '../../services/tournament.service';
import { UserSoldadosService } from '../../services/user-soldados-service.service';
import { TecnologiaCombateService } from '../../services/tecnologia-combate.service';
import { UserServiceService } from '../../services/user-service.service';
import { ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';

import { ResourcesService } from '../../services/resources.service';
import { LandsService } from '../../services/lands-service.service';
import { forkJoin } from 'rxjs';
import { TokenService } from '../../services/token.service';
interface SoldadoData {
  Mago: { cantidad: number; fuerza: number; vida: number };
  Guerrero: { cantidad: number; fuerza: number; vida: number };
  Arquero: { cantidad: number; fuerza: number; vida: number };
}
interface Resource {
  id: number;
  name: string;
  image: string;
  quantity: number;
}

interface ResultadoBatalla {
  ganador: Participant;
  soldadosRestantes1: SoldadoData;
  soldadosRestantes2: SoldadoData;
  detallesBatalla: any[];  // Agregar esta propiedad
}


@Component({
  selector: 'app-tournament-battle',
  templateUrl: './tournament-battle.component.html',
  styleUrls: ['./tournament-battle.component.css']
})
export class TournamentBattleComponent implements OnInit {
  tournamentId: number = 0;
  participants: Participant[] = [];
  stages: any[] = [];
  reward: number = 0; // Variable para la recompensa en monedas de plata
  battleDetails: any[] = []; // Aquí almacenaremos los detalles de cada enfrentamiento
  userId: number | null = null;
  allMatchesHaveWinner: boolean = false;
  isUserInvolvedInBattle: boolean = false; 
  currentRound: number = 1; // Inicializa la ronda actual
  showBattleDetails: boolean = false; // Variable para controlar la visibilidad
  userBattles: any[] = [];
  userBattlesDetails: any[] = [];

  user: any;
  hasPortLand: boolean = false;
  loading: boolean = false; // Variable para controlar el estado de carga
  isTournamentAvailable: boolean = false;
  currentSection: string = 'torneo';
  constructor(
    private route: ActivatedRoute, 
    private tournamentService: TournamentService, 
    private userSoldadosService: UserSoldadosService,
    private tecnologiaCombateService: TecnologiaCombateService,
    private cdr: ChangeDetectorRef,
    private resourseService:ResourcesService,
    private landsService: LandsService,
    private tokenService:TokenService,
    private router:Router,
    private userService:  UserServiceService // Servicio para actualizar el balance del usuario
  ) { const userIdStr = localStorage.getItem('user_id');
    this.userId = userIdStr ? parseInt(userIdStr, 10) : null;}

  ngOnInit(): void {
    
    const userId = localStorage.getItem('user_id');
    if (!userId) {
      console.error('El usuario no está logueado');
      return;
    }{
   
      if (userId) {
        this.userService.getUserById(+userId).subscribe(user => {
          this.user = user;
          this.loadUserResources();
        
          this.checkIfHasPortLand();
        });
      }
    }
  
    this.tournamentId = +this.route.snapshot.paramMap.get('id')!;
    this.loadTournamentData();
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
  // Cargar datos del torneo, incluyendo la recompensa y los participantes
  loadTournamentData(): void {
    
 
// Obtener detalles del torneo (incluye la recompensa)
    this.tournamentService.getTournamentById(this.tournamentId).subscribe(
      (tournament) => {
        if (tournament.status && ['closed', 'open', 'finished'].includes(tournament.status)) {
          this.router.navigate(['/tournament']); // Redirige a la ruta '/tournament'
          return; // Detenemos la ejecución
        }
        this.reward = tournament.reward; // Asignamos la recompensa del torneo
        this.loadParticipants(); // Cargar participantes una vez tenemos la recompensa
      },
      error => console.error('Error loading tournament details', error)
    );
  }
  startTournament(): void {
    this.currentRound = 1; // Reinicia la ronda al comenzar un torneo
    // Lógica para iniciar el torneo
  }
  
  advanceToNextRound(): void {
    this.startNewRound(); // Incrementa la ronda actual
    // Lógica para avanzar a la siguiente ronda
  }
  
  async waitForNextRound() {
    return new Promise(resolve => setTimeout(resolve, 10000)); // Espera 2 segundos
  }
  // Cargar participantes
  loadParticipants(): void {
    this.tournamentService.getParticipantsByTournamentId(this.tournamentId).subscribe(
      (data: Participant[]) => {
        this.participants = data;
        
        this.organizeMatches(); // Organizar enfrentamientos al cargar participantes
      },
      
   
error => console.error('Error loading participants', error)
    );
  }


  async organizeMatches(): Promise<void> {
    this.stages = [];
    let currentRoundParticipants = this.shuffleParticipants(this.participants);
  
    while (currentRoundParticipants.length > 1) {
        const round = [];
        const nextRoundParticipants = [];
    
        for (let i = 0; i < currentRoundParticipants.length; i += 2) {
            const participant1 = currentRoundParticipants[i];
            const participant2 = currentRoundParticipants[i + 1] || null;
    
            if (!participant2) {
                nextRoundParticipants.push(participant1); // Pasa automáticamente a la siguiente ronda
            } else {
                const winner = await this.simulateBattle(participant1, participant2);
                nextRoundParticipants.push(winner);
                round.push({ participant1, participant2, winner });
            }
        }

        // Almacena los resultados de la ronda para visualización
        this.stages.push(round);

        // Espera para mostrar la actualización de la ronda y marca los eliminados al final
        await this.waitForNextRound();
        
        // Marca a los perdedores solo después de que termine la ronda y se muestren los resultados
        for (const match of round) {
            const loser = match.winner === match.participant1 ? match.participant2 : match.participant1;
            if (loser) loser.eliminated = true;
        }

        // Prepara los participantes para la próxima ronda
        currentRoundParticipants = nextRoundParticipants;

        // Actualiza el estado de ganador después de cada ronda
        this.updateMatchWinnerStatus();
    }
  
    const finalWinner = currentRoundParticipants[0];
    console.log('Ganador del torneo:', finalWinner);
    this.awardRewardToWinner(finalWinner);
  }
  
  
  updateMatchWinnerStatus(): void {
    const lastStage = this.stages[this.stages.length - 1];
    this.allMatchesHaveWinner = lastStage?.every((match: any) => match.winner !== null);
  }
  


  // Otorga la recompensa al ganador final
  awardRewardToWinner(winner: Participant): void {
    // Sumar la recompensa al balance actual del usuario
    this.userService.getUserById(winner.user_id).subscribe(user => {
        const updatedUser = {
            ...user,
            password: '', // Asegúrate de no enviar la contraseña en la actualización
            balance_silver: user.balance_silver + this.reward
        };

        // Actualizar el balance del usuario
        this.userService.updateUser(winner.user_id, updatedUser).subscribe(
            () => {
                console.log(`Recompensa de ${this.reward} monedas de plata otorgada al usuario ${winner.user_id}`);
                
                // Crear un registro del ganador
                const winnerData = {
                    user_id: winner.user_id,
                    tournament_id: this.tournamentId // Asegúrate de tener acceso a `tournamentId`
                };
                
                // Llamar al método addWinner en el TournamentService
                this.tournamentService.addWinner(winnerData).subscribe(
                    () => console.log(`Registro de ganador creado para el usuario ${winner.user_id} en el torneo ${this.tournamentId}`),
                    error => console.error('Error al crear el registro del ganador', error)
                );
            },
            error => console.error('Error al actualizar el balance del usuario', error)
        );
    });
}


  // Shuffle participants
  shuffleParticipants(participants: Participant[]): Participant[] {
    for (let i = participants.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [participants[i], participants[j]] = [participants[j], participants[i]];
    }
    return participants;
  }

  // Create stages based on participant count
  createStages(participants: Participant[]): any[] {
    const stages = [];
    const numStages = Math.ceil(Math.log2(participants.length));
    let currentRoundParticipants = participants;

    for (let stage = 0; stage < numStages; stage++) {
      const round = [];
      for (let i = 0; i < currentRoundParticipants.length; i += 2) {
        round.push({
          match: i / 2 + 1,
          participant1: currentRoundParticipants[i],
          participant2: currentRoundParticipants[i + 1] || null // Odd participants pass automatically
        });
      }
      stages.push(round);
      
      // Simulate winners advancing to the next round (this is where battle logic will be applied)
      currentRoundParticipants = currentRoundParticipants.slice(0, currentRoundParticipants.length / 2);
    }

    return stages;
  }

  // Simulate battle between two participants
// Simulando la batalla y determinando el ganador
async simulateBattle(participant1: Participant, participant2: Participant): Promise<Participant> {
  console.log(`Simulando batalla entre ${participant1.user_id} y ${participant2.user_id}`);

  const [soldados1, soldados2] = await Promise.all([
    this.getParticipantSoldiers(participant1.user_id),
    this.getParticipantSoldiers(participant2.user_id),
  ]);

  // Asegúrate de que 'fight' retorne un ResultadoBatalla
  const resultado: ResultadoBatalla = await this.fight(participant1, participant2, soldados1, soldados2);

  const winner = resultado.ganador;
  const loser = winner === participant1 ? participant2 : participant1;

  // Marcar al perdedor como eliminado
  loser.eliminated = true;

  console.log(`Ganador de la batalla entre ${participant1.user_id} y ${participant2.user_id}: ${winner.user_id}`);
  return winner;
}


getParticipantSoldiers(userId: number): Promise<SoldadoData> {
  return new Promise((resolve, reject) => {
    this.userSoldadosService.getUserSoldados(userId).subscribe(
      async (soldados) => {
        const soldiersData: SoldadoData = {
          Mago: { cantidad: 0, fuerza: 0, vida: 0 },
          Guerrero: { cantidad: 0, fuerza: 0, vida: 0 },
          Arquero: { cantidad: 0, fuerza: 0, vida: 0 }
        };

        console.log(soldados); // Verifica los datos devueltos por la API

        // Iterar sobre los soldados y asignar cantidad, fuerza y vida específicas para cada tipo
        for (const soldado of soldados) {
          const cantidad = Number(soldado.cantidad) || 0;  // Asegurarse de que cantidad sea un número
          const fuerza = Number(soldado.fuerza) || 0;    // Asegurarse de que fuerza sea un número
          const vida = Number(soldado.vida) || 0;        // Asegurarse de que vida sea un número

          // Obtener el beneficio de tecnología para este tipo de soldado
          const beneficio = await this.getTechnologyBenefit(userId, soldado.tipo);
          const ataqueExtra = beneficio?.ataque ?? 0;
          const vidaExtra = beneficio?.vida ?? 0;

          // Asignar valores específicos para cada tipo de soldado
          if (soldado.tipo === 'Mago') {
            const ataqueAdicional = Number(ataqueExtra);
            const vidaAdicional = Number(vidaExtra);
          
            soldiersData.Mago.cantidad = cantidad;
            soldiersData.Mago.fuerza = (fuerza + ataqueAdicional) * cantidad;
            soldiersData.Mago.vida = (vida + vidaAdicional) * cantidad;
          
            console.log(`Asignación Mago - Cantidad: ${cantidad}, Fuerza Total: ${soldiersData.Mago.fuerza}, Vida Total: ${soldiersData.Mago.vida}`);
          } else if (soldado.tipo === 'Guerrero') {
            const ataqueAdicional = Number(ataqueExtra);
            const vidaAdicional = Number(vidaExtra);
          
            soldiersData.Guerrero.cantidad = cantidad;
            soldiersData.Guerrero.fuerza = (fuerza + ataqueAdicional) * cantidad;
            soldiersData.Guerrero.vida = (vida + vidaAdicional) * cantidad;
          
            console.log(`Asignación Guerrero - Cantidad: ${cantidad}, Fuerza Total: ${soldiersData.Guerrero.fuerza}, Vida Total: ${soldiersData.Guerrero.vida}`);
          } else if (soldado.tipo === 'Arquero') {
            const ataqueAdicional = Number(ataqueExtra);
            const vidaAdicional = Number(vidaExtra);
          
            soldiersData.Arquero.cantidad = cantidad;
            soldiersData.Arquero.fuerza = (fuerza + ataqueAdicional) * cantidad;
            soldiersData.Arquero.vida = (vida + vidaAdicional) * cantidad;
          
            console.log(`Asignación Arquero - Cantidad: ${cantidad}, Fuerza Total: ${soldiersData.Arquero.fuerza}, Vida Total: ${soldiersData.Arquero.vida}`);
          }
          
          
        }

        // Verificar el resultado de soldiersData después del cálculo
        console.log(`Datos finales de soldados para el usuario ${userId}:`, soldiersData);
        resolve(soldiersData);
      },
      (error) => reject(error)
    );
  });
}

  

  // Get technology benefit for a soldier type
  getTechnologyBenefit(userId: number, tipoSoldado: string): Promise<any> {
    return new Promise((resolve) => {
      this.tecnologiaCombateService.getTecnologiaBeneficio(userId, tipoSoldado).subscribe(
        (beneficio) => resolve(beneficio),
        (error) => resolve({ ataque: 0, vida: 0 }) // Default if no benefit
      );
    });
  }
  isUserInvolved(detail: any): boolean {
    const userId = localStorage.getItem('user_id'); // Obtén el user_id desde localStorage
    return detail.participant1?.id === userId || detail.participant2?.id === userId;
  }
  startNewRound(): void {
    this.currentRound++;
  }
  allBattleDetails: any[] = [];
  async fight(
    participant1: Participant,
    participant2: Participant,
    soldados1: SoldadoData,
    soldados2: SoldadoData
  ): Promise<ResultadoBatalla> {
    const userId = Number(localStorage.getItem('user_id')); // Usuario logueado
    const resultado = await this.calculateBattle(participant1, participant2, soldados1, soldados2);
  
    // Guardar todos los detalles
    this.allBattleDetails.push({
      ronda: this.currentRound, // Asegúrate de tener una variable para la ronda actual
      participant1,
      participant2,
      detalles: resultado.detalles
    });
  
    // Mostrar detalles solo si incluye al usuario logueado
    this.showBattleDetails = participant1.id === userId || participant2.id === userId;
  
    if (this.showBattleDetails) {
      this.battleDetails = this.allBattleDetails.filter(
        (detail) =>
          detail.participant1.id === userId ||
          detail.participant2.id === userId
      );
    }
  
    // Retornar resultado del ganador
    return {
      ganador: this.getWinner(participant1, participant2, soldados1, soldados2),
      soldadosRestantes1: soldados1,
      soldadosRestantes2: soldados2,
      detallesBatalla: resultado.detalles
    };
  }
  
  
  async calculateBattle(
    participant1: Participant,
    participant2: Participant,
    soldados1: SoldadoData,
    soldados2: SoldadoData
  ): Promise<{ detalles: any[] }> {
    const order = ['Mago', 'Arquero', 'Guerrero'] as const;
    const detalles: any[] = [];
  
    const vidaRestante = {
      player1: { Mago: soldados1.Mago.vida, Arquero: soldados1.Arquero.vida, Guerrero: soldados1.Guerrero.vida },
      player2: { Mago: soldados2.Mago.vida, Arquero: soldados2.Arquero.vida, Guerrero: soldados2.Guerrero.vida },
    };
  
    for (const type1 of order) {
      for (const type2 of order) {
        while (soldados1[type1].cantidad > 0 && soldados2[type2].cantidad > 0) {
          // Recalcular fuerza total en cada iteración
          let fuerzaTotal1 = soldados1[type1].fuerza * soldados1[type1].cantidad;
          let fuerzaTotal2 = soldados2[type2].fuerza * soldados2[type2].cantidad;
  
          // Aplicar ventajas
          if (
            (type1 === 'Mago' && type2 === 'Guerrero') ||
            (type1 === 'Guerrero' && type2 === 'Arquero') ||
            (type1 === 'Arquero' && type2 === 'Mago')
          ) {
            fuerzaTotal1 *= 2;
          } else if (
            (type2 === 'Mago' && type1 === 'Guerrero') ||
            (type2 === 'Guerrero' && type1 === 'Arquero') ||
            (type2 === 'Arquero' && type1 === 'Mago')
          ) {
            fuerzaTotal2 *= 2;
          }
  
          // Daño infligido
          const daño1 = Math.min(vidaRestante.player2[type2], fuerzaTotal1);
          const daño2 = Math.min(vidaRestante.player1[type1], fuerzaTotal2);
  
          // Actualizar vida restante
          vidaRestante.player1[type1] -= daño2;
          vidaRestante.player2[type2] -= daño1;
  
          // Vida por soldado
          const vidaPorSoldado1 = soldados1[type1].vida / soldados1[type1].cantidad;
          const vidaPorSoldado2 = soldados2[type2].vida / soldados2[type2].cantidad;
  
          // Pérdidas
          const perdidos1 = Math.min(soldados1[type1].cantidad, Math.ceil(daño2 / vidaPorSoldado1));
          const perdidos2 = Math.min(soldados2[type2].cantidad, Math.ceil(daño1 / vidaPorSoldado2));
  
          // Actualizar cantidad de soldados
          soldados1[type1].cantidad -= perdidos1;
          soldados2[type2].cantidad -= perdidos2;
  
          // Registrar detalles
          detalles.push({
            tipoAtacante: type1,
            tipoDefensor: type2,
            vidaInicial1: vidaRestante.player1[type1] + daño2,
            vidaInicial2: vidaRestante.player2[type2] + daño1,
            fuerzaTotal1,
            fuerzaTotal2,
            dañoInfligido1: daño1,
            dañoInfligido2: daño2,
            perdidos1,
            perdidos2,
            vidaRestante1: vidaRestante.player1[type1],
            vidaRestante2: vidaRestante.player2[type2],
            restantes1: soldados1[type1].cantidad,
            restantes2: soldados2[type2].cantidad,
          });
  
          // Verificar si quedan soldados
          if (vidaRestante.player1[type1] <= 0) soldados1[type1].cantidad = 0;
          if (vidaRestante.player2[type2] <= 0) soldados2[type2].cantidad = 0;
        }
      }
    }
  
    return { detalles };
  }
  
  
  
  
  getWinner(
    participant1: Participant,
    participant2: Participant,
    soldados1: SoldadoData,
    soldados2: SoldadoData
  ): Participant {
    const total1 = soldados1.Mago.cantidad + soldados1.Arquero.cantidad + soldados1.Guerrero.cantidad;
    const total2 = soldados2.Mago.cantidad + soldados2.Arquero.cantidad + soldados2.Guerrero.cantidad;
  
    if (total1 > total2) return participant1;
    if (total2 > total1) return participant2;
  
    // Empate, elegir al azar
    return Math.random() < 0.5 ? participant1 : participant2;
  }
  
  
  async battleByType(type1: keyof SoldadoData, type2: keyof SoldadoData, soldados1: SoldadoData, soldados2: SoldadoData): Promise<{ loss1: number, loss2: number }> {
    let fuerza1 = soldados1[type1].fuerza;
    let fuerza2 = soldados2[type2].fuerza;
    const vida1 = soldados1[type1].vida;
    const vida2 = soldados2[type2].vida;
  
    // Aplicar ventaja de combate
    if ((type1 === 'Mago' && type2 === 'Guerrero') || 
        (type1 === 'Guerrero' && type2 === 'Arquero') || 
        (type1 === 'Arquero' && type2 === 'Mago')) {
      fuerza1 *= 2; // Duplicar fuerza de type1 si tiene ventaja sobre type2
    } else if ((type2 === 'Mago' && type1 === 'Guerrero') || 
               (type2 === 'Guerrero' && type1 === 'Arquero') || 
               (type2 === 'Arquero' && type1 === 'Mago')) {
      fuerza2 *= 2; // Duplicar fuerza de type2 si tiene ventaja sobre type1
    }
  
    const loss1 = Math.min(fuerza2, vida1);
    const loss2 = Math.min(fuerza1, vida2);
  
    console.log(`Pérdidas resultantes para ${type1} de ${soldados1[type1]}: ${loss1}, para ${soldados2[type2]}: ${loss2}`);
    console.log("Battle Details:", {
      type1, type2, fuerza1, fuerza2, vida1, vida2, loss1, loss2
    });
  
    // Guardar detalles de esta batalla
    this.battleDetails.push({
      type1: type1,
      type2: type2,
      fuerza1: fuerza1,
      fuerza2: fuerza2,
      vida1: vida1,
      vida2: vida2,
      loss1: loss1,
      loss2: loss2,
      remaining1: soldados1[type1].cantidad - loss1,
      remaining2: soldados2[type2].cantidad - loss2,
  
    });
    this.cdr.detectChanges();
    
    return { loss1, loss2 };
  }
  
  
  getBattleWinner(battle: any): string {
    const total1 = battle.detalles.reduce((acc: number, curr: any) => acc + curr.restantes1, 0);
    const total2 = battle.detalles.reduce((acc: number, curr: any) => acc + curr.restantes2, 0);
  
    if (total1 > total2) return battle.participant1.nombre;
    if (total2 > total1) return battle.participant2.nombre;
    return 'Empate';
  }
  
  showUserBattles(): void {
    const userId = Number(localStorage.getItem('user_id')); // Usuario logueado
  
    // Filtrar batallas donde el usuario logueado es uno de los participantes
    this.userBattlesDetails = this.allBattleDetails
      .filter(
        (battle) =>
          battle.participant1.id === userId || battle.participant2.id === userId
      )
      .map((battle) => ({
        ...battle,
        winner: battle.detalles.some((detalle: any) => detalle.restantes1 > 0)
          ? battle.participant1.username
          : battle.participant2.username,
      }));
  }
  
  getSoldierIcon(type: string): string {
    switch (type.toLowerCase()) {
      case 'mago':
        return 'fas fa-hat-wizard text-indigo-500';
      case 'guerrero':
        return 'fas fa-shield-alt text-red-500';
      case 'arquero':
        return 'fas fa-bullseye text-green-500';
      default:
        return 'fas fa-user text-gray-500';
    }
  }
  
// Calcular la fuerza total para un tipo de soldado específico
async calculateSoldierForce(soldado: { cantidad: number; fuerza: number; vida: number }): Promise<number> {
  return soldado.cantidad * soldado.fuerza;
}

// Calcular la vida total para un tipo de soldado específico
async calculateSoldierLife(soldado: { cantidad: number; fuerza: number; vida: number }): Promise<number> {
  return soldado.cantidad * soldado.vida;
}

}
