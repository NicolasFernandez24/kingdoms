import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { TechnologiesService } from '../../services/technologies.service';

interface TechnologyLevel {
  id:number;
  level: string;
  benefit: number; // Cambia el tipo a number
  cost: string; // O mantén este como string si lo necesitas así
}

@Component({
  selector: 'app-ver-niveles-tecnologia',
  templateUrl: './ver-niveles-tecnologia.component.html',
  styleUrls: ['./ver-niveles-tecnologia.component.css']
})
export class VerNivelesTecnologiaComponent implements OnInit {
  @Input() tecnologiaId: number | null = null; // ID de la tecnología a mostrar
  @Output() editLevel = new EventEmitter<number>(); // Evento para editar un nivel
  @Output() deleteLevel = new EventEmitter<number>(); // Evento para eliminar un nivel

  niveles: TechnologyLevel[] = [];
  loading = false;
  error: string | null = null;
  newLevel: TechnologyLevel = {id:0, level: '', benefit: 0, cost: '' }; // Objeto para el nuevo nivel
  editingLevel: TechnologyLevel | null = null; // Nivel que se está editando

  constructor(private technologiesService: TechnologiesService) {}

  ngOnInit() {
    if (this.tecnologiaId) {
      this.loadNiveles();
    }
  }

  loadNiveles() {
    if (!this.tecnologiaId) return;

    this.loading = true;
    this.error = null;

    this.technologiesService.getTechnologyById(this.tecnologiaId).subscribe({
      next: (response) => {
        console.log(response);
        this.niveles = response.levels; // Asume que la respuesta es una lista de niveles
      },
      error: (err) => {
        console.error('Error al obtener niveles:', err);
        this.error = 'Hubo un problema al cargar los niveles. Inténtalo de nuevo más tarde.';
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  onEditLevel(levelId: number) {
    // Encontrar el nivel que se está editando
    const nivel = this.niveles.find(n => n.id === levelId);
    if (nivel) {
      this.editingLevel = { ...nivel }; // Hacer una copia del nivel para editar
      this.newLevel = { ...nivel, benefit: nivel.benefit * 100 }; // Restablecer los valores en el formulario
    }
  }

  onDeleteLevel(levelId: number, tecnologiaId: number | null) {
    if (tecnologiaId !== null) {
      this.technologiesService.deleteTechnologyLevel( levelId).subscribe(() => {
        this.loadNiveles(); // Recargar niveles después de eliminar
      });
    } else {
      console.error('El ID de tecnología es nulo.');
      this.error = 'No se puede eliminar el nivel. ID de tecnología no disponible.';
    }
  }

  addLevel() {
    if (this.tecnologiaId !== null) { // Verifica que tecnologiaId no sea null
      const benefitValue = parseFloat(this.newLevel.benefit.toString());
      if (!isNaN(benefitValue) && benefitValue >= 0) {
        this.newLevel.benefit = benefitValue / 100; // Convertir a decimal
      } else {
        console.error('El beneficio ingresado no es válido.');
        this.error = 'El beneficio debe ser un número positivo.';
        return; // Salir si el beneficio no es válido
      }

      if (this.editingLevel) {
        // Si estamos editando un nivel, actualizamos
        this.technologiesService.updateTechnologyLevel(this.tecnologiaId, this.editingLevel.id, this.newLevel).subscribe(() => {
          this.loadNiveles(); // Recargar niveles después de editar
          this.resetForm(); // Resetear el formulario
        });
      } else {
        // Si no estamos editando, creamos un nuevo nivel
        this.technologiesService.createTechnologyLevel(this.tecnologiaId, this.newLevel).subscribe(() => {
          this.loadNiveles(); // Recargar niveles después de agregar
          this.resetForm(); // Resetear el formulario
        });
      }
    } else {
      console.error('El ID de tecnología es nulo.');
      this.error = 'No se puede agregar el nivel. ID de tecnología no disponible.';
    }
  }

  resetForm() {
    this.newLevel = { id:0 ,level: '', benefit: 0, cost: '' }; // Resetear el nuevo nivel
    this.editingLevel = null; // Limpiar la edición
  }
}
