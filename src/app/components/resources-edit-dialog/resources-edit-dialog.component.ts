import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';

interface Resource {
  id: number;
  name: string;
  image: string;
  value_silver: number;
  value_royal_gold: number;
}

@Component({
  selector: 'resource-edit-dialog',
  templateUrl: './resources-edit-dialog.component.html',
  styleUrls: ['./resources-edit-dialog.component.css']
})
export class ResourceEditDialogComponent implements OnChanges {
  @Input() resource: Resource | null = null;
  @Output() save = new EventEmitter<Partial<Resource> | null>();
  imagePreview: string | ArrayBuffer | null = null;
  formData: Partial<Resource> = {};
  selectedImage: File | null = null;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['resource']) {
      this.formData = { ...this.resource };
      this.imagePreview = this.resource?.image || null;
    }
  }

  onImageChange(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedImage = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  submit(): void {
    if (!this.resource) {
     
      this.save.emit(null);
      return;
    }

    const updatedResource: Partial<Resource> = { ...this.formData };

    if (this.selectedImage && this.imagePreview !== this.resource.image) {
      updatedResource.image = this.imagePreview as string;
    }

    this.save.emit(updatedResource);
  }

  close(): void {
    this.save.emit(null);
  }
}
