import { Component, Input, OnInit, Output, EventEmitter } from '@angular/core';
import { StructuresService } from '../../services/structure.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-editar-nivel',
  templateUrl: './editar-nivel.component.html',
  styleUrls: ['./editar-nivel.component.css']
})
export class EditarNivelComponent implements OnInit {
  @Input() estructuraId!: number; // ID de la estructura a la que pertenece el nivel
  @Input() nivelId!: number; // ID del nivel que se va a editar
  @Output() levelUpdated = new EventEmitter<void>(); // Evento que se emite cuando el nivel se actualiza
  nivelForm!: FormGroup; // Formulario para editar el nivel
  isLoading = true; // Estado de carga
  isSubmitting = false; // Estado de envío

  constructor(
    private fb: FormBuilder,
    private structuresService: StructuresService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.getNivel();
  }

  initForm(): void {
    this.nivelForm = this.fb.group({
      level: ['', [Validators.required, Validators.min(1)]],
      benefit_increase: ['', [Validators.required, Validators.min(0)]],
      cost: ['', [Validators.required, Validators.min(0)]],
      time: ['', [Validators.required, Validators.min(0)]]
    });
  }

  getNivel(): void {
    if (this.estructuraId === undefined || this.nivelId === undefined) {
      console.error('ID de estructura o nivel no definido');
      return;
    }

    this.structuresService.getStructureUpgradeById(this.estructuraId, this.nivelId)
      .subscribe((data: any) => {
        this.nivelForm.patchValue(data);
        this.isLoading = false;
      }, error => {
        console.error('Error al obtener el nivel', error);
        this.isLoading = false;
      });
  }

  onSubmit(): void {
    if (this.nivelForm.invalid) {
      return;
    }

    this.isSubmitting = true;

    this.structuresService.updateStructureUpgrade(this.estructuraId, this.nivelId, this.nivelForm.value)
      .subscribe(() => {
        this.isSubmitting = false;
        this.levelUpdated.emit(); // Emitimos el evento para indicar que el nivel se actualizó
      }, error => {
        console.error('Error al actualizar el nivel', error);
        this.isSubmitting = false;
      });
  }
}
