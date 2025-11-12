import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'app-land-resource-edit-dialog',
  templateUrl: './land-resource-edit-dialog.component.html',
  styleUrls: ['./land-resource-edit-dialog.component.css']
})
export class LandResourceEditDialogComponent implements OnInit {
  @Input() landResource: any | null = null;
  @Input() lands: any[] = [];
  @Input() resources: any[] = [];
  @Output() save = new EventEmitter<any>();
  @Output() closeDialog = new EventEmitter<void>();

  formData: any = {
    land_id: null,
    resources: []
  };

  isEditMode: boolean = false; // Nueva propiedad para controlar el modo de edición

  ngOnInit(): void {
    if (this.landResource) {
      this.isEditMode = true; // Estamos en modo edición
      console.log(this.landResource)
      this.formData.land_id = this.landResource.id;
      this.formData.resources = this.landResource.resources.map((resource: any) => ({
        resource_id: resource.resource_id,
        production_probability: resource.production_probability
      }));
    } else {
      this.isEditMode = false; // Modo creación
      this.addResource(); // Añadir al menos un recurso en modo creación
    }
  }

  addResource(): void {
    this.formData.resources.push({ resource_id: null, production_probability: 0 });
  }

  removeResource(index: number): void {
    this.formData.resources.splice(index, 1);
  }

  submit(): void {
    const resourcesToSave = this.formData.resources.map((resource: any) => ({
    
      resource_id: resource.resource_id,
      production_probability: resource.production_probability || 0
    }));

    console.log(this.landResource.id,resourcesToSave)
    this.save.emit({ id: this.formData.land_id, resources: resourcesToSave });
  }

  close(): void {
    this.closeDialog.emit();
  }

  getResourceName(resourceId: number): string {
    const resource = this.resources.find(r => r.id === resourceId);
    return resource ? resource.name : '';
  }

  getDialogTitle(): string {
    return this.isEditMode ? 'Editar Recurso de Tierra' : 'Crear Recurso de Tierra';
  }

  getSubmitButtonText(): string {
    return this.isEditMode ? 'Actualizar' : 'Crear';
  }
}
