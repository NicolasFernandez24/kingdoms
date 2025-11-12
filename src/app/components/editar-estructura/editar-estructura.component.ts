import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StructuresService } from '../../services/structure.service';
import { LandsService } from '../../services/lands-service.service'; // Importa el servicio de lands

@Component({
  selector: 'app-editar-estructura',
  templateUrl: './editar-estructura.component.html',
  styleUrls: ['./editar-estructura.component.css']
})
export class EditarEstructuraComponent implements OnInit {
  @Input() estructuraId!: number; // ID de la estructura que se va a editar
  @Output() structureUpdated = new EventEmitter<void>(); // Evento que se emite cuando la estructura se actualiza
  estructuraForm!: FormGroup; // Formulario para editar la estructura
  isLoading = true; // Estado de carga
  isSubmitting = false; // Estado de envío
  lands: any[] = []; // Lista de lands filtradas
  errorMessage: string | null = null; // Mensaje de error

  constructor(
    private fb: FormBuilder,
    private structuresService: StructuresService,
    private landsService: LandsService // Inyecta el servicio de lands
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadLands(); // Carga las lands al inicializar
  }

  initForm(): void {
    this.estructuraForm = this.fb.group({
      land_id: ['', Validators.required],
      type: ['', Validators.required],
      benefit: ['', [Validators.required, Validators.min(0)]],
     
      upgrade_cost: ['', [Validators.required, Validators.min(0)]],
      upgrade_time: ['', [Validators.required, Validators.min(0)]]
    });
  }

  loadLands(): void {
    this.landsService.getAllLands().subscribe(
      data => {
        this.lands = data.filter((land: any) => land.type === 'Structure'); // Filtra lands por tipo "structure"
        this.getEstructura();
      },
      error => {
        console.error('Error al cargar los lands', error);
        this.errorMessage = 'Error al cargar los lands';
        this.isLoading = false;
      }
    );
  }

  getEstructura(): void {
    if (this.estructuraId == null) {
      this.errorMessage = 'ID de estructura no definido';
      this.isLoading = false;
      return;
    }

    this.structuresService.getStructureById(this.estructuraId)
      .subscribe(
        (data: any) => {
          this.estructuraForm.patchValue(data);
          this.isLoading = false;
        },
        error => {
          console.error('Error al obtener la estructura', error);
          this.errorMessage = 'Error al obtener la estructura';
          this.isLoading = false;
        }
      );
  }

  onSubmit(): void {
    if (this.estructuraForm.invalid) {
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = null;

    this.structuresService.updateStructure(this.estructuraId, this.estructuraForm.value)
      .subscribe(
        () => {
          this.isSubmitting = false;
          this.structureUpdated.emit(); // Emitimos el evento para indicar que la estructura se actualizó
        },
        error => {
          console.error('Error al actualizar la estructura', error);
          this.errorMessage = 'Error al actualizar la estructura';
          this.isSubmitting = false;
        }
      );
  }
}
