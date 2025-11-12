import { Component, OnInit } from '@angular/core';
import { AllianceMinesService } from '../../services/alliance-mines.service';
import { ResourcesService } from '../../services/resources.service';
interface Resource {
  id?:number;
  resource_id: number;
  probability: number;
  view_probability:number;
}
@Component({
  selector: 'app-minas-alianzas-admin',
  templateUrl: './minas-alianzas-admin.component.html',
  styleUrls: ['./minas-alianzas-admin.component.css']
})
export class MinasAlianzasAdminComponent implements OnInit {
  mines: any[] = [];
  resources: any[] = [];
  selectedResources: any[] = [];
  currentMine: any = {
    alliance_id: null,
    production_interval_minutes: null,
    price: null,
    resources: [],
    mostrar: false 
  };
  showModal: boolean = false;
  showResourceModal: boolean = false;
  isEditMode: boolean = false;

  constructor(
    private allianceMinesService: AllianceMinesService,
    private resourcesService: ResourcesService
  ) {}

  ngOnInit(): void {
    this.loadMines();
    this.loadResources();
  }

  loadMines(): void {
    this.allianceMinesService.getAllMines().subscribe(data => {
      this.mines = data;
      console.log(this.mines)
    });
  }

  loadResources(): void {
    this.resourcesService.getAllResources().subscribe(data => {
      this.resources = data;
    });
  }

  openCreateModal(): void {
    this.isEditMode = false;
    this.currentMine = {
      alliance_id: null,
      production_interval_minutes: null,
      price: null,
      resources: [],
      mostrar: false,
      
    };
    this.selectedResources = [];
    this.showModal = true;
  }

  openEditModal(mine: any): void {
    this.isEditMode = true;
    this.currentMine = { ...mine };
    // Asegúrate de que selectedResources solo contenga los recursos actuales
    this.selectedResources = mine.resources.map((resource: any) => ({
        resource_id: resource.resource_id,
        probability: resource.probability,
        view_probability:resource.view_probability
    }));
    this.showModal = true;
}

  openResourceSelector(): void {
    this.showResourceModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  closeResourceModal(): void {
    this.showResourceModal = false;
  }

  createMine(): void {
    this.allianceMinesService.createMine(this.currentMine).subscribe(() => {
      this.loadMines();
      this.closeModal();
    });
  }

  updateMine(): void {
    this.allianceMinesService.updateMine(this.currentMine.id, this.currentMine).subscribe((response) => {
    
      this.loadMines(); // Recargar la lista de minas si es necesario
      this.closeModal(); // Cerrar el modal
    });
  }
  
  onSubmit(): void {
    if (this.isEditMode) {
      this.updateMine();
    } else {
      this.createMine();
    }
  }
  

  deleteMine(id: number): void {
    this.allianceMinesService.deleteMine(id).subscribe(() => {
      this.loadMines();
    });
  }

  addSelectedResources(): void {
    const resourceMap = new Map<number, Resource>();
  
    // Mapeamos recursos existentes a un mapa por ID
    this.currentMine.resources.forEach((resource: Resource) => {
      resourceMap.set(resource.resource_id, resource);
    });
  
    // Agregar recursos seleccionados
    this.selectedResources.forEach((selected: Resource) => {
      // Si el recurso no existe, lo agregamos
      
      if (!resourceMap.has(selected.resource_id)) {
        // Asigna una probabilidad predeterminada o una probabilidad que desees
        resourceMap.set(selected.resource_id, { resource_id: selected.resource_id, probability: selected.probability,view_probability:selected.view_probability || 0 });
      }
    });
   
    // Actualizamos currentMine.resources
    this.currentMine.resources = Array.from(resourceMap.values());
    this.selectedResources = []; // Limpiar recursos seleccionados después de agregarlos
    this.closeResourceModal();
  }
  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.currentMine.image = e.target.result; // Guardar la imagen en Base64
      };
      reader.readAsDataURL(file);
    }
  }
  toggleResource(resource: Resource): void {
    console.log(resource)
    console.log(this.currentMine.resources)
    const existingIndex = this.currentMine.resources.findIndex((r: Resource) => r.resource_id === resource.id);
    console.log("Índice encontrado:", existingIndex);
  
    if (existingIndex > -1) {
        this.currentMine.resources.splice(existingIndex, 1);
    } else {
        this.currentMine.resources.push({ resource_id: resource.id, probability: 0 });
    }
  
    const selectedIndex = this.selectedResources.findIndex((r: Resource) => r.resource_id === resource.id);
    if (selectedIndex > -1) {
        this.selectedResources.splice(selectedIndex, 1);
    } else {
        this.selectedResources.push({ resource_id: resource.id, probability: 0 });
    }
  }
  
  
  isResourceSelected(resourceId: number): boolean {
    
    return this.currentMine.resources.some((r: Resource) => r.resource_id === resourceId);

  }
  

  removeResource(index: number): void {
    this.currentMine.resources.splice(index, 1); // Eliminar de currentMine.resources
}

}
