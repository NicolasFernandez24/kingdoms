import { Component } from '@angular/core';
import { TechnologiesService } from '../../services/technologies.service';

@Component({
  selector: 'app-agregar-tecnologia',
  templateUrl: './agregar-tecnologia.component.html',
  styleUrls: ['./agregar-tecnologia.component.css']
})
export class AgregarTecnologiaComponent {
  tecnologia = {
    name: '',
    description: '',
    price:0,
    levels: [{ level: 1, benefit: 0, cost: 0 }]  // Inicialmente un nivel
  };
  loading = false;
  error: string | null = null;

  constructor(private technologiesService: TechnologiesService) {}

  agregarTecnologia() {
    console.log('Datos enviados:', this.tecnologia); // Verifica los datos enviados
    this.loading = true;
    this.error = null;
  
    this.technologiesService.createTechnology(this.tecnologia).subscribe({
      next: (response) => {
        console.log('Tecnología creada con éxito:', response);
        this.tecnologia = { name: '', description: '', price: 0, levels: [{ level: 1, benefit: 0, cost: 0 }] }; // Limpiar formulario
      },
      error: (err) => {
        console.error('Error al crear tecnología:', err);
        this.error = 'Hubo un problema al crear la tecnología. Inténtalo de nuevo más tarde.';
      },
      complete: () => {
        this.loading = false;
      }
    });
  }
  

  agregarNivel() {
    // Agregar un nuevo nivel vacío
    this.tecnologia.levels.push({ level: this.tecnologia.levels.length + 1, benefit: 0, cost: 0 });
  }

  eliminarNivel(index: number) {
    // Eliminar el nivel seleccionado
    this.tecnologia.levels.splice(index, 1);
  }
}
