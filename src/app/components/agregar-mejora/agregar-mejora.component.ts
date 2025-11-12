import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StructuresService } from '../../services/structure.service';

@Component({
  selector: 'app-agregar-mejora',
  templateUrl: './agregar-mejora.component.html',
  styleUrls: ['./agregar-mejora.component.css']
})
export class AgregarMejoraComponent {
  @Input() estructuraId!: number; // ID de la estructura a la que se va a agregar la mejora
  @Output() upgradeAdded = new EventEmitter<void>(); // Evento que se emite cuando se agrega una mejora
  mejoraForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private structuresService: StructuresService
  ) {
    this.mejoraForm = this.fb.group({
      level: ['', [Validators.required, Validators.min(1)]],
      benefit_increase: ['', [Validators.required, Validators.min(0)]],
      cost: ['', [Validators.required, Validators.min(0)]],
      time: ['', [Validators.required, Validators.min(0)]]
    });
  }

  onSubmit(): void {
    if (this.mejoraForm.valid) {
      const upgradeData = { ...this.mejoraForm.value };
      console.log(this.estructuraId,upgradeData)
      this.structuresService.createStructureUpgrade(this.estructuraId, upgradeData).subscribe(
        response => {
          console.log('Mejora agregada con éxito:', response);
          this.upgradeAdded.emit(); // Emite el evento para notificar que se agregó la mejora
        },
        error => {
          console.error('Error al agregar la mejora:', error);
        }
      );
    }
  }
}
