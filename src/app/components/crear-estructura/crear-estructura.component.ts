import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StructuresService } from '../../services/structure.service';
import { LandsService } from '../../services/lands-service.service';
interface Land {
  id: number;
  name: string;
  zone: string;
  level: number;
  type: string;
  resource_type: string;
  image: string;
}

@Component({
  selector: 'app-crear-estructura',
  templateUrl: './crear-estructura.component.html',
  styleUrls: ['./crear-estructura.component.css']
})
export class CrearEstructuraComponent implements OnInit {
  estructuraForm: FormGroup;
  lands: Land[] = []; // Usa la interfaz Land para la lista de lands

  @Output() structureCreated = new EventEmitter<void>();

  constructor(
    private structuresService: StructuresService,
    private landService: LandsService,
    private fb: FormBuilder
  ) {
    this.estructuraForm = this.fb.group({
      land_id: ['', Validators.required],
      type: ['', Validators.required],
      benefit: ['', [Validators.required, Validators.min(0)]],
      
      upgrade_cost: ['', [Validators.required, Validators.min(0)]],
      upgrade_time: ['', [Validators.required, Validators.min(0)]],
    });
  }

  ngOnInit(): void {
    this.loadLands();
  }

  loadLands(): void {
    this.landService.getAllLands().subscribe(
      data => {
        // Filtra los lands para mostrar solo los de tipo "structure"
        this.lands = data.filter((land: Land) => land.type === 'Structure');
      },
      error => console.error('Error al cargar los lands', error)
    );
  }

  onSubmit(): void {
    if (this.estructuraForm.valid) {
      this.structuresService.createStructure(this.estructuraForm.value).subscribe(
        response => {
          console.log('Estructura creada con éxito:', response);
          this.structureCreated.emit(); // Emite el evento para notificar que se creó la estructura
        },
        error => {
          console.error('Error al crear la estructura:', error);
        }
      );
    }
  }
}
