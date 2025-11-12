import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { TechnologiesService } from '../../services/technologies.service';

@Component({
  selector: 'app-editar-tecnologia',
  templateUrl: './editar-tecnologia.component.html',
  styleUrls: ['./editar-tecnologia.component.css']
})
export class EditarTecnologiaComponent implements OnInit {
  @Input() tecnologiaId!: number;
  @Output() tecnologiaUpdated = new EventEmitter<void>();

  tecnologia = {
    name: '',
    description: ''
  };

  loading = false;
  error: string | null = null;

  constructor(private technologiesService: TechnologiesService) {}

  ngOnInit() {
    this.obtenerTecnologia();
  }

  obtenerTecnologia() {
    this.loading = true;
    this.technologiesService.getTechnologyById(this.tecnologiaId).subscribe({
      next: (response) => {
        this.tecnologia = response;
      },
      error: (err) => {
        console.error('Error al obtener tecnología:', err);
        this.error = 'No se pudo cargar la tecnología. Inténtalo de nuevo más tarde.';
      },
      complete: () => {
        this.loading = false;
      }
    });
  }

  editarTecnologia() {
    this.loading = true;
    this.error = null;

    this.technologiesService.updateTechnology(this.tecnologiaId, this.tecnologia).subscribe({
      next: (response) => {
        console.log('Tecnología actualizada con éxito:', response);
        this.tecnologiaUpdated.emit();
      },
      error: (err) => {
        console.error('Error al actualizar tecnología:', err);
        this.error = 'Hubo un problema al actualizar la tecnología. Inténtalo de nuevo más tarde.';
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
}
