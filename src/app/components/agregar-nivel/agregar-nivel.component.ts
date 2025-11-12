import { Component, Input, Output, EventEmitter } from '@angular/core';
import { TechnologiesService } from '../../services/technologies.service';

@Component({
  selector: 'app-agregar-nivel',
  templateUrl: './agregar-nivel.component.html',
  styleUrls: ['./agregar-nivel.component.css']
})
export class AgregarNivelComponent {
  @Input() tecnologiaId!: number;
  @Output() nivelAdded = new EventEmitter<void>();

  nivel = {
    level: 0,
    benefit: 0,
    cost: 0
  };

  loading = false;
  error: string | null = null;

  constructor(private technologiesService: TechnologiesService) {}

  agregarNivel() {
    this.loading = true;
    this.error = null;

    this.technologiesService.createTechnologyLevel(this.tecnologiaId, this.nivel).subscribe({
      next: (response) => {
        console.log('Nivel agregado con éxito:', response);
        this.nivelAdded.emit();
        this.nivel = { level: 0, benefit: 0, cost: 0 }; // Limpiar el formulario
      },
      error: (err) => {
        console.error('Error al agregar nivel:', err);
        this.error = 'Hubo un problema al agregar el nivel. Inténtalo de nuevo más tarde.';
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
