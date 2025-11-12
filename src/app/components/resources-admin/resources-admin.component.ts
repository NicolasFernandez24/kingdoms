import { Component, OnInit } from '@angular/core';
import { ResourcesService } from '../../services/resources.service';
import { V } from '@angular/cdk/keycodes';

@Component({
  selector: 'app-resources-admin',
  templateUrl: './resources-admin.component.html',
  styleUrls: ['./resources-admin.component.css']
})
export class ResourcesAdminComponent implements OnInit {
  resources: any[] = [];
  selectedResource: any | null = null;
  isConfirmDialogVisible: boolean = false;
  isEditDialogVisible: boolean = false;
  confirmMessage: string = '';
  isLoading = true;
  error: string | null = null;

  constructor(
    private resourcesService: ResourcesService
  ) {}

  ngOnInit(): void {
    this.loadResources();
  }

  loadResources(): void {
    this.resourcesService.getAllResources().subscribe(
      data => {
        this.resources = data.map((resource: any) => ({
          ...resource,
          image: resource.image ? resource.image.replace(/^"(.*)"$/, '$1') : '' // Elimina comillas alrededor de la cadena base64
        }));
        this.isLoading = false;
      },
      err => {
        this.error = 'Error loading resources';
        this.isLoading = false;
      }
    );
  }

  editResource(resource: any): void {
    this.selectedResource = { ...resource };
    this.isEditDialogVisible = true;
  }

  createResource(): void {
    this.selectedResource = {
      name: '',
      image: '',
      value_silver:'',
      value_royal_gold: '',
    };
    this.isEditDialogVisible = true;
  }

  deleteResource(id: number): void {
    this.confirmMessage = 'Are you sure you want to delete this resource?';
    this.isConfirmDialogVisible = true;
    this.selectedResource = this.resources.find(resource => resource.id === id) || null;
  }

  onConfirmDelete(confirmed: boolean): void {
    if (confirmed && this.selectedResource) {
      this.resourcesService.deleteResource(this.selectedResource.id).subscribe(
        () => {
          this.resources = this.resources.filter(resource => resource.id !== this.selectedResource!.id);
          this.isConfirmDialogVisible = false;
        },
        err => {
          this.error = 'Error deleting resource';
          this.isConfirmDialogVisible = false;
        }
      );
    } else {
      this.isConfirmDialogVisible = false;
    }
  }

  getFoto(photoPaths: string): string { 
    return `/assets/${photoPaths}`;
  }

  onSaveResource(updatedResource: any): void {
    if (updatedResource) {
      if (updatedResource.id) {
        
        // Actualizar un recurso existente
        this.resourcesService.updateResource(updatedResource.id, {
          name: updatedResource.name,
          value_silver: updatedResource.value_silver,
          value_royal_gold: updatedResource.value_royal_gold,
          image: updatedResource.image
        }).subscribe(
          () => {
            const index = this.resources.findIndex(r => r.id === updatedResource.id);
            if (index > -1) {
              this.resources[index] = { ...this.resources[index], ...updatedResource };
            }
            this.isEditDialogVisible = false;
          },
          err => {
            this.error = 'Error updating resource';
          }
        );
      } else {
        // Crear un nuevo recurso
        this.resourcesService.createResource({
          name: updatedResource.name,
          value_silver: updatedResource.value_silver,
          value_royal_gold: updatedResource.value_royal_gold,
          image: updatedResource.image
        }).subscribe(
          newResource => {
            this.resources.push(newResource);
            this.isEditDialogVisible = false;
          },
          err => {
            this.error = 'Error creating resource';
          }
        );
      }
    } else {
      this.isEditDialogVisible = false;
    }
  }
}
