import { Component, OnInit } from '@angular/core';
import { LandResourceService } from '../../services/land-resource.service';
import { LandsService } from '../../services/lands-service.service';
import { ResourcesService } from '../../services/resources.service';
import { forkJoin } from 'rxjs';
@Component({
  selector: 'app-land-resource-admin',
  templateUrl: './land-resource-admin.component.html',
  styleUrls: ['./land-resource-admin.component.css']
})
export class LandResourceAdminComponent implements OnInit {
  landResources: any[] = [];
  lands: any[] = [];
  resources: any[] = [];
  selectedLandResource: any | null = null;
  isConfirmDialogVisible: boolean = false;
  isEditDialogVisible: boolean = false;
  isCreateDialogVisible: boolean = false;
  confirmMessage: string = '';
  isLoading = true;
  error: string | null = null;

  constructor(
    private landResourceService: LandResourceService,
    private landsService: LandsService,
    private resourcesService: ResourcesService
  ) {}

  ngOnInit(): void {
    this.loadData();
  }
  loadData(): void {
    forkJoin([
      this.landsService.getAllLands(),
      this.resourcesService.getAllResources(),
      this.landResourceService.getLandResources()
    ]).subscribe(
      ([lands, resources, landResources]) => {
        this.lands = lands.filter((land: any) => land.type === 'Mine'); // Solo minas
        this.resources = resources;
        this.landResources = landResources;
        
        console.log('Lands:', this.lands);
        console.log('Resources:', this.resources);
        console.log('Land Resources:', this.landResources);
        
        // Ahora que tienes todos los datos, puedes actualizar los detalles
        this.updateLandResourceDetails();
        this.isLoading = false;
      },
      err => {
        this.error = 'Error al cargar los datos';
        this.isLoading = false;
      }
    );
  }
  
  
  loadLandResources(): void {
    this.landResourceService.getLandResources().subscribe(
      data => {
        this.landResources = data;
        
        this.updateLandResourceDetails();
        this.isLoading = false;
      },
      err => {
        this.error = 'Error al cargar los recursos de tierra';
        this.isLoading = false;
      }
    );
  }

  

  updateLandResourceDetails(): void {
    const groupedLandResources: { [key: string]: any } = {};
  
    // Recorremos todos los recursos de tierra
    this.landResources.forEach(landResource => {
      const landId = landResource.land_id;
      const landData = this.lands.find((l: any) => l.id === landId);
      
      // Asegúrate de que tienes los datos de tierra
      if (!landData) {
        console.warn(`No se encontró tierra para land_id: ${landId}`);
        return; // Si no hay tierra, no procesamos este recurso
      }
  
      if (!groupedLandResources[landId]) {
        // Creamos la entrada de tierra si no existe aún
        groupedLandResources[landId] = {
          ...landData, // Extraemos los datos completos de la tierra
          resources: []
        };
      }
  
      // Agregamos los recursos a la tierra
      groupedLandResources[landId].resources.push({
        ...landResource, // Datos del recurso
        resource_name: this.resources.find((r: any) => r.id === landResource.resource_id)?.name || 'Desconocido'
      });
    });
  
    // Convertimos el objeto a un array con las tierras y sus respectivos recursos
    this.landResources = Object.values(groupedLandResources);
    console.log(this.landResources); // Verifica si todos los datos se fusionan correctamente
  }
  
  
  

  // Abrir el diálogo para crear un nuevo recurso
  openCreateDialog(): void {
    this.isCreateDialogVisible = true;
    this.selectedLandResource = { land_id: '', resource_id: '', production_probability: 0 };
  }

  // Abrir el diálogo para editar un recurso existente
  openEditDialog(resource: any): void {
    this.isEditDialogVisible = true;
    this.selectedLandResource = { ...resource };
  }

  // Guardar o actualizar un recurso de tierra
  saveLandResource(): void {
    if (this.selectedLandResource.id) {
      // Actualizar recurso existente
      this.landResourceService.updateLandResource(this.selectedLandResource.id, this.selectedLandResource).subscribe(
        () => {
          this.loadLandResources();
          this.isEditDialogVisible = false;
        },
        err => {
          this.error = 'Error al actualizar el recurso';
        }
      );
    } else {
      // Crear nuevo recurso
      this.landResourceService.createLandResource(this.selectedLandResource).subscribe(
        () => {
          this.loadLandResources();
          this.isCreateDialogVisible = false;
        },
        err => {
          this.error = 'Error al crear el recurso';
        }
      );
    }
  }

  // Eliminar un recurso de tierra
  confirmDeleteResource(resource: any): void {
    this.isConfirmDialogVisible = true;
    this.confirmMessage = `¿Seguro que deseas eliminar el recurso ${resource.resource_name}?`;
    this.selectedLandResource = resource;
  }

  deleteLandResource(): void {
    if (this.selectedLandResource) {
      this.landResourceService.deleteLandResource(this.selectedLandResource.id).subscribe(
        () => {
          this.loadLandResources();
          this.isConfirmDialogVisible = false;
        },
        err => {
          this.error = 'Error al eliminar el recurso';
        }
      );
    }
  }

  closeDialog(): void {
    this.isEditDialogVisible = false;
    this.isCreateDialogVisible = false;
    this.selectedLandResource = null;
  }
}
