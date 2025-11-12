import { Component, EventEmitter, Input, Output, OnChanges, SimpleChanges } from '@angular/core';

interface Land {
  id: number;
  name: string;
  zone: string;
  level: number;
  type: string;
  image: string;
  image_comprada: string | null;
  fondo?: string | null;
  durabilidad_minima?: number;  // Agregar durabilidad mínima
  durabilidad_maxima?: number;  // Agregar durabilidad máxima
  cantidad?: number;            // Agregar cantidad
}

@Component({
  selector: 'land-edit-dialog',
  templateUrl: './lands-edit-dialog.component.html',
  styleUrls: ['./lands-edit-dialog.component.css']
})
export class LandEditDialogComponent implements OnChanges {
  @Input() land: Land | null = null;
  @Output() save = new EventEmitter<Partial<Land> | null>();
  
  imagePreview: string | ArrayBuffer | null = null;
  imageCompradaPreview: string | ArrayBuffer | null = null;
  fondoPreview: string | ArrayBuffer | null = null; // Vista previa de la imagen de fondo
  formData: Partial<Land> = {};
  
  selectedImage: File | null = null; // Imagen normal
  selectedImageComprada: File | null = null; // Imagen comprada
  selectedFondo: File | null = null; // Imagen de fondo
  
  landTypes = ['gratis','Land', 'Port', 'Forest', 'Mine','Ocean','Rock','Valley-Land','Structure'];
  allowedZones = ['rockie valley', 'toxic', 'inferno', 'ocean','cyberpunk','zombies','vikingos','egipcios'];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['land']) {
      console.log('Land changed:', changes['land'].currentValue);
      this.formData = { ...this.land };
      this.imagePreview = this.land?.image || null;
      this.imageCompradaPreview = this.land?.image_comprada || null;
      this.fondoPreview = this.land?.fondo || null; // Inicializar vista previa del fondo
      console.log('Form data initialized:', this.formData);
    }
  }

  // Manejo de la imagen normal
  onImageChange(event: any): void {
    console.log('Normal image file selected:', event.target.files[0]);
    const file = event.target.files[0];
    if (file) {
      this.selectedImage = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
        console.log('Image preview updated:', this.imagePreview);
      };
      reader.readAsDataURL(file);
    }
  }

  // Manejo de la imagen comprada
  onImageCompradaChange(event: any): void {
    console.log('Purchased image file selected:', event.target.files[0]);
    const file = event.target.files[0];
    if (file) {
      this.selectedImageComprada = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageCompradaPreview = e.target.result;
        console.log('Purchased image preview updated:', this.imageCompradaPreview);
      };
      reader.readAsDataURL(file);
    }
  }

  // Manejo de la imagen de fondo
  onFondoChange(event: any): void {
    console.log('Background image file selected:', event.target.files[0]);
    const file = event.target.files[0];
    if (file) {
      this.selectedFondo = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.fondoPreview = e.target.result;
        console.log('Background preview updated:', this.fondoPreview);
      };
      reader.readAsDataURL(file);
    }
  }

  // Al enviar el formulario
submit(): void {
  console.log('Form submission started');
  if (!this.land) {
    console.log('No land provided. Emitting null.');
    this.save.emit(null);
    return;
  }

  const updatedLand: Partial<Land> = { ...this.formData };
  console.log('Initial updatedLand:', updatedLand);

  // Actualiza la imagen si ha cambiado
  if (this.selectedImage && this.imagePreview !== this.land.image) {
    updatedLand.image = this.imagePreview as string;
    console.log('Normal image updated:', updatedLand.image);
  }

  // Actualiza la imagen comprada si ha cambiado
  if (this.selectedImageComprada && this.imageCompradaPreview !== this.land?.image_comprada) {
    updatedLand.image_comprada = this.imageCompradaPreview as string;
    console.log('Purchased image updated:', updatedLand.image_comprada);
  }

  // Actualiza la imagen de fondo si ha cambiado
  if (this.selectedFondo && this.fondoPreview !== this.land?.fondo) {
    updatedLand.fondo = this.fondoPreview as string;
    console.log('Background image updated:', updatedLand.fondo);
  }

  // Actualizar durabilidad y cantidad si el tipo de land es 'Mina'
  if (this.formData.type === 'Mina') {
    updatedLand.durabilidad_minima = this.formData.durabilidad_minima;
    updatedLand.durabilidad_maxima = this.formData.durabilidad_maxima;
    updatedLand.cantidad = this.formData.cantidad;
    console.log('Durabilidad y cantidad actualizadas:', updatedLand.durabilidad_minima, updatedLand.durabilidad_maxima, updatedLand.cantidad);
  }

  console.log('Final updatedLand being emitted:', updatedLand);
  this.save.emit(updatedLand); // Emitir los cambios
}


  close(): void {
    console.log('Dialog closed without saving');
    this.save.emit(null); // Cerrar el diálogo sin guardar
  }
}
