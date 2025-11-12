import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { StructuresService } from '../../services/structure.service';

@Component({
  selector: 'app-ver-niveles',
  templateUrl: './ver-niveles.component.html',
  styleUrls: ['./ver-niveles.component.css']
})
export class VerNivelesComponent implements OnInit {
  @Input() estructuraId!: number; // ID de la estructura para obtener los niveles
  @Output() editLevel = new EventEmitter<number>(); // Emite el ID del nivel para editarlo
  levels: any[] = []; // Array para almacenar los niveles de la estructura
  isLoading = true; // Estado de carga
  isEditModalVisible = false; // Controla la visibilidad del modal
  selectedLevel: any = null; // Almacena el nivel seleccionado para edición

  constructor(private structuresService: StructuresService) {}

  ngOnInit(): void {
    this.getNiveles();
  }

  getNiveles(): void {
    this.structuresService.getStructureUpgrades(this.estructuraId)
      .subscribe((data: any[]) => {
        this.levels = data;
        this.isLoading = false;
      }, error => {
        console.error('Error al obtener los niveles', error);
        this.isLoading = false;
      });
  }

  onEditLevel(levelId: number): void {
    this.selectedLevel = this.levels.find(level => level.id === levelId); // Encuentra el nivel seleccionado
    this.selectedLevel.benefit_increase=this.selectedLevel.benefit_increase *100
    this.isEditModalVisible = true; // Muestra el modal de edición
  }

  closeModal(): void {
    this.isEditModalVisible = false; // Cierra el modal
    this.selectedLevel = null; // Limpia el nivel seleccionado
  }

  saveLevel(): void {
    if (this.selectedLevel) {
      // Llama al servicio para actualizar el nivel
      this.structuresService.updateStructureUpgrade(this.estructuraId, this.selectedLevel.id, {
        level: this.selectedLevel.level,
        benefit_increase: this.selectedLevel.benefit_increase /100,
        cost: this.selectedLevel.cost,
        time: this.selectedLevel.time
      }).subscribe(
        response => {
          console.log('Nivel actualizado exitosamente:', response);
          // Aquí puedes agregar lógica para mostrar un mensaje de éxito si lo deseas
          this.closeModal(); // Cierra el modal después de guardar
          this.getNiveles(); // Vuelve a cargar los niveles actualizados
        },
        error => {
          console.error('Error al actualizar el nivel:', error);
          // Aquí puedes agregar lógica para mostrar un mensaje de error si lo deseas
        }
      );
    }
  }
}
