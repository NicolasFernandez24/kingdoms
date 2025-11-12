import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { TechnologiesService } from '../../services/technologies.service'; // Asegúrate de que esta ruta sea correcta

@Component({
  selector: 'app-ver-tecnologias',
  templateUrl: './ver-tecnologias.component.html',
  styleUrls: ['./ver-tecnologias.component.css']
})
export class VerTecnologiasComponent implements OnInit {
  tecnologias: any[] = []; // Cambia `any` por la interfaz correspondiente
  selectedTecnologiaId: number | null = null;
  @Output() viewLevels = new EventEmitter<number>();
  @Output() editTecnologia = new EventEmitter<number>();
  constructor(private tecnologiasService: TechnologiesService) {}

  ngOnInit() {
    this.loadTecnologias();
  }

  loadTecnologias() {
    this.tecnologiasService.getAllTechnologies().subscribe(
      (data: any[]) => {
        this.tecnologias = data;
      },
      error => {
        console.error('Error loading tecnologias', error);
      }
    );
  }

  onEdit(tecnologiaId: number) {
    this.selectedTecnologiaId = tecnologiaId;
    // Aquí podrías emitir un evento o cambiar la vista si es necesario
    this.editTecnologia.emit(tecnologiaId);
  }
  onlevel(tecnologiaId: number) {
    this.selectedTecnologiaId = tecnologiaId;
    
    // Aquí podrías emitir un evento o cambiar la vista si es necesario
    this.viewLevels.emit(tecnologiaId);
  }
  onDelete(tecnologiaId: number) {
    if (confirm('Are you sure you want to delete this tecnologia?')) {
      this.tecnologiasService.deleteTechnology(tecnologiaId).subscribe(
        () => {
          this.tecnologias = this.tecnologias.filter(t => t.id !== tecnologiaId);
        },
        error => {
          console.error('Error deleting tecnologia', error);
        }
      );
    }
  }
}
