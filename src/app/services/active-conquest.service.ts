// conquest.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ConquestService } from './conquest.service'; // Asegúrate de importar correctamente tu servicio
import { LandsService } from './lands-service.service';
import { StructuresService } from './structure.service';
import { UserStructureService } from './user-structure.service';
import { environment } from '../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class ActiveConquestService {
  private activeConquests = new BehaviorSubject<any[]>([]); // Estado de las conquistas activas

  constructor(private conquestService: ConquestService,private landsService: LandsService,private structureService:StructuresService,private userStructure:UserStructureService) {}

  // Método para agregar una conquista activa
  addActiveConquest(conquest: any) {
    this.activeConquests.next([...this.activeConquests.getValue(), conquest]);
  }

  // Método para verificar las conquistas activas
  checkActiveConquests() {
    const conquests = this.activeConquests.getValue();
    conquests.forEach(conquest => {
      const currentTime = new Date().getTime();
      if (currentTime >= new Date(conquest.end_time).getTime()) {
        this.completeConquest(conquest.userId, conquest.landId);
      }
    });
  }

  private completeConquest(userId: number, landId: number) {
    // Verificar si el usuario ya tiene la tierra
    this.landsService.checkUserHasLand(userId, landId).subscribe(response => {
      if (response.exists) {
        console.log('Ya has conquistado esta tierra.');
        return; // Salir si ya se tiene la tierra
      }
  
      // Crear la relación del usuario con la tierra conquistada
      this.landsService.createUserLand({
        user_id: userId,
        land_id: landId,
        payment_method: 'default' // Asegúrate de manejar esto según tu lógica
      }).subscribe(() => {
        // Verificar si la tierra tiene una estructura
        this.structureService.getStructureByLandId(landId).subscribe({
          next: (structure) => {
            if (structure) {
              // Si tiene una estructura, crear registro en `user_structures` con nivel 1
              this.userStructure.createUserStructure({
                user_id: userId,
                structure_id: structure.id,
                level: 1,
                upgrade_cost: structure.upgrade_cost,
                upgrade_time: structure.upgrade_time,
                benefit: structure.benefit
              }).subscribe(() => {
                // Marcar la conquista como completa
                this.conquestService.completeConquest(userId, landId).subscribe(() => {
                  console.log('Conquista completada automáticamente');
                  this.updateActiveConquests(userId, landId);
                });
              });
            } else {
              // Si no hay estructura, proceder a completar la conquista
              this.conquestService.completeConquest(userId, landId).subscribe(() => {
                console.log('Conquista completada automáticamente');
                this.updateActiveConquests(userId, landId);
              });
            }
          },
          error: (err) => {
            if (err.status === 404) {
              console.log('No se encontró estructura, completando la conquista.');
              // Si no hay estructura, proceder a completar la conquista
              this.conquestService.completeConquest(userId, landId).subscribe(() => {
                console.log('Conquista completada automáticamente');
                this.updateActiveConquests(userId, landId);
              });
            } else {
              console.error('Error al verificar la estructura:', err);
            }
          }
        });
      }, error => {
        console.error('Error al crear la relación de usuario con la tierra:', error);
      });
    }, error => {
      console.error('Error al verificar si el usuario tiene la tierra:', error);
    });
  }
  
  private updateActiveConquests(userId: number, landId: number) {
    // Remover la conquista completada de la lista activa
    const conquests = this.activeConquests.getValue();
    this.activeConquests.next(conquests.filter(c => c.userId !== userId || c.landId !== landId));
  
    // Aquí puedes actualizar la interfaz del usuario o enviar notificaciones
  }
  
  
}
