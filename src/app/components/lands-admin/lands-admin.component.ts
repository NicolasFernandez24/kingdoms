import { Component, OnInit } from '@angular/core';
import { LandsService } from '../../services/lands-service.service';
import { FondoZonaService } from '../../services/fondo-zona.service';
@Component({
  selector: 'app-lands-admin',
  templateUrl: './lands-admin.component.html',
  styleUrls: ['./lands-admin.component.css']
})
export class LandsAdminComponent implements OnInit {
  lands: any[] = [];
  selectedLand: any | null = null;
  isConfirmDialogVisible: boolean = false;
  isEditDialogVisible: boolean = false;
  confirmMessage: string = '';
  isLoading = true;
  error: string | null = null;
  zones: string[] = ['Rockie Valley', 'Toxic', 'Inferno', 'Ocean' ,'Cyberpunk','Zombies','Vikingos','Egipcios'];
  selectedZone: string | null = null;
  selectedLevel: number | null = null;
  levels: number[] = [];
  filteredLands: any[] = [];
  isAssignImageModalVisible = false;
  selectedZoneName = '';
  selectedImage: File | null = null;
  fondoZonas: any[] = [];
  constructor(
    private landsService: LandsService,
    private fondoZonaService: FondoZonaService
  ) {}

  ngOnInit(): void {
    console.log('LandsAdminComponent initialized');
    this.loadLands();
    this.loadFondoZonas();
  }
  openAssignImageModal() {
    this.isAssignImageModalVisible = true;
  }

  // Cierra el modal
  closeAssignImageModal() {
    this.isAssignImageModalVisible = false;
    this.selectedZoneName = ''; // Reiniciar el nombre de la zona
    this.selectedImage = null; // Reiniciar la imagen seleccionada
  }

  // Maneja la selección de imagen
  onImageSelected(event: any) {
    this.selectedImage = event.target.files[0]; // Guarda la imagen seleccionada
  }

  // Crea el fondo_zona
  createFondoZona() {
    if (!this.selectedZoneName || !this.selectedImage) {
      alert('Por favor, selecciona un nombre y una imagen.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e: any) => {
      const imageData = e.target.result;

      // Crea el objeto para enviar
      const fondoZonaData = {
        name: this.selectedZoneName,
        imagen: imageData
      };

      this.fondoZonaService.createZona(fondoZonaData).subscribe(response => {
        console.log('Fondo zona creado:', response);
        this.closeAssignImageModal(); // Cierra el modal
        // Aquí puedes agregar lógica para actualizar la lista de zonas o mostrar un mensaje de éxito
      }, error => {
        console.error('Error creando fondo zona:', error);
        alert('Error creando fondo zona. Por favor, intenta de nuevo.');
      });
    };

    reader.readAsDataURL(this.selectedImage); // Leer la imagen como base64
  }
  updateFondoZona(fondo: any): void {
    const updatedData: any = {};
  
    // Si el nombre fue modificado
    if (fondo.newName && fondo.newName !== fondo.name) {
      updatedData.name = fondo.newName;
    }
  
    // Si la imagen fue modificada
    if (fondo.newImage) {
      // Convertimos la imagen seleccionada en base64 o en un formato que tu backend maneje
      const reader = new FileReader();
      reader.readAsDataURL(fondo.newImage);
      reader.onload = () => {
        updatedData.imagen = reader.result; // Imagen convertida
        this.saveZona(fondo.name, updatedData); // Guardar la zona
      };
    } else {
      // Si no hay imagen nueva, guardamos los cambios solo con el nombre
      this.saveZona(fondo.name, updatedData);
    }
  }
   // Cargar todas las fondo_zona
   loadFondoZonas(): void {
    this.fondoZonaService.getAllZonas().subscribe(
      (data) => {
        this.fondoZonas = data;
        this.isLoading = false;
      },
      (error) => {
        this.error = 'Error al cargar las zonas.';
        this.isLoading = false;
      }
    );
  }
  onImageSelectedup(event: any, fondo: any): void {
    const file = event.target.files[0];
    if (file) {
      fondo.newImage = file; // Asignamos la nueva imagen al objeto fondo
    }
  }
  
  saveZona(oldName: string, updatedData: any): void {
    this.fondoZonaService.updateZona(oldName, updatedData).subscribe(
      () => {
        alert('Zona actualizada correctamente.');
      },
      (error) => {
        alert('Error al actualizar la zona.');
      }
    );
  }
  

  loadLands(): void {
    console.log('Loading lands...');
    this.landsService.getAllLands().subscribe(
      data => {
        console.log('Lands data received:', data);
        this.lands = data.map((land: any) => ({
          ...land,
          image: land.image ? land.image.replace(/^"(.*)"$/, '$1') : '', // Elimina comillas alrededor de la cadena base64
          image_comprada: land.image_comprada ? land.image_comprada.replace(/^"(.*)"$/, '$1') : '' // Elimina comillas alrededor de la imagen_comprada
        }));
        console.log('Processed lands data:', this.lands);
        this.isLoading = false;
      },
      err => {
        console.error('Error loading lands:', err);
        this.error = 'Error loading lands';
        this.isLoading = false;
      }
    );
  }

  editLand(land: any): void {
    console.log('Editing land:', land);
    this.selectedLand = { ...land };
    console.log('Selected land for editing:', this.selectedLand);
    this.isEditDialogVisible = true;
  }

  createLand(): void {
    console.log('Creating new land');
    this.selectedLand = {
      name: '',
      zone: '',
      level: 0,
      type: '',
      image: '',
      image_comprada: '', // Incluye el campo de image_comprada al crear una nueva land
     durabilidad_minina:0,
     durabilidad_maxima:0,
     cantidad:0,
    };
    console.log('Initialized new land object:', this.selectedLand);
    this.isEditDialogVisible = true;
  }

  deleteLand(id: number): void {
    console.log('Attempting to delete land with id:', id);
    this.confirmMessage = 'Are you sure you want to delete this land?';
    this.isConfirmDialogVisible = true;
    this.selectedLand = this.lands.find(land => land.id === id) || null;
    console.log('Land selected for deletion:', this.selectedLand);
  }

  onConfirmDelete(confirmed: boolean): void {
    console.log('Delete confirmed:', confirmed);
    if (confirmed && this.selectedLand) {
      console.log('Confirmed delete for land with id:', this.selectedLand.id);
      this.landsService.deleteLand(this.selectedLand.id).subscribe(
        () => {
          console.log('Land deleted successfully');
          this.lands = this.lands.filter(land => land.id !== this.selectedLand!.id);
          console.log('Updated lands after deletion:', this.lands);
          this.isConfirmDialogVisible = false;
        },
        err => {
          console.error('Error deleting land:', err);
          this.error = 'Error deleting land';
          this.isConfirmDialogVisible = false;
        }
      );
    } else {
      console.log('Delete canceled');
      this.isConfirmDialogVisible = false;
    }
  }

  getFoto(photoPaths: string): string {
    console.log('Generating path for image:', photoPaths);
    return `assets/${photoPaths}`;
  }

  onSaveLand(updatedLand: any): void {
    console.log('Saving land:', updatedLand);
    if (updatedLand) {
      if (updatedLand.id) {
        console.log('Updating land with id:', updatedLand.id);
        this.landsService.updateLand(updatedLand.id, updatedLand).subscribe(
          () => {
            console.log('Land updated successfully');
            const index = this.lands.findIndex(l => l.id === updatedLand.id);
            if (index > -1) {
              console.log('Updating land at index:', index);
              this.lands[index] = { ...this.lands[index], ...updatedLand };
              console.log('Updated land:', this.lands[index]);
            }
            this.isEditDialogVisible = false;
          },
          err => {
            console.error('Error updating land:', err);
            this.error = 'Error updating land';
          }
        );
      } else {
        console.log('Creating new land');
        this.landsService.createLand(updatedLand).subscribe(
          newLand => {
            console.log('Land created successfully:', newLand);
            this.lands.push(newLand);
            console.log('Updated lands list after creation:', this.lands);
            this.isEditDialogVisible = false;
          },
          err => {
            console.error('Error creating land:', err);
            this.error = 'Error creating land';
          }
        );
      }
    } else {
      console.log('Save land canceled');
      this.isEditDialogVisible = false;
    }
  }

  onSelectZone(zone: string): void {
    console.log('Zone selected:', zone);
    this.selectedZone = zone.toLowerCase(); // Convertir a minúsculas
    console.log('Selected zone:', this.selectedZone);
    this.selectedLevel = null;
    this.levels = [...new Set(this.lands.filter(land => land.zone === this.selectedZone).map(land => land.level))]
      .sort((a, b) => a - b); // Ordenar niveles de menor a mayor
    console.log('Available levels for selected zone:', this.levels);
    this.filteredLands = [];
  }

  onSelectLevel(level: number): void {
    console.log('Level selected:', level);
    this.selectedLevel = level;
    this.filteredLands = this.lands
      .filter(land => land.zone === this.selectedZone && land.level === level)
      .sort((a, b) => a.level - b.level); // Asegurar que las lands también se ordenen por nivel
    console.log('Filtered lands for zone and level:', this.filteredLands);
  }
}
