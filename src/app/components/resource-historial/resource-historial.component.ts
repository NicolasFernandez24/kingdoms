import { Component, OnInit } from '@angular/core';
import { ResourcesService } from '../../services/resources.service';

@Component({
  selector: 'app-resource-historial',
  templateUrl: './resource-historial.component.html',
  styleUrls: ['./resource-historial.component.css']
})
export class ResourceHistorialComponent implements OnInit {
  resourceHistorial: any[] = [];
  filteredResourceHistorial: any[] = [];
  searchUserName: string = ''; // Campo de filtro para el nombre de usuario
  userId: number = 1; // Ajusta esto para el ID del usuario actual

  constructor(private resourcesService: ResourcesService) {}

  ngOnInit(): void {
    this.loadResourceHistorial();
  }

  loadResourceHistorial(): void {
    this.resourcesService.getResourceHistorial().subscribe(
      (data: any[]) => { // Especificamos que `data` es un array de objetos de cualquier tipo
        // Ordena por `id` o `fecha_reclamacion` de más antiguo a más reciente
        this.resourceHistorial = data.sort((a: any, b: any) => a.id - b.id);
        this.filteredResourceHistorial = this.resourceHistorial;
      },
      (error) => {
        console.error('Error loading resource historial:', error);
      }
    );
  }
  

  // Método para filtrar el historial de recursos por nombre de usuario
  filterByUserName(): void {
    this.filteredResourceHistorial = this.resourceHistorial.filter(resource =>
      resource.user_name.toLowerCase().includes(this.searchUserName.toLowerCase())
    );
  }
}
