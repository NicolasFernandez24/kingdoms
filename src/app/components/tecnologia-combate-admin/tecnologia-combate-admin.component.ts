import { Component, OnInit } from '@angular/core';
import { TecnologiaCombateService } from '../../services/tecnologia-combate.service';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';

interface Tecnologia {
  id: number;
  nombre: string;
  precio: number;
  niveles: Nivel[];
}

interface Nivel {
  level: number; // Cambiado de 'nivel' a 'level'
  beneficio: number;
  precio:number;
}

@Component({
  selector: 'app-tecnologia-combate-admin',
  templateUrl: './tecnologia-combate-admin.component.html',
  styleUrls: ['./tecnologia-combate-admin.component.css']
})
export class TecnologiaCombateAdminComponent implements OnInit {
  tecnologias: Tecnologia[] = [];
  tecnologiaForm: FormGroup;
  isEdit: boolean = false;
  editTecnologiaId: number | null = null;

  constructor(private fb: FormBuilder, private tecnologiaService: TecnologiaCombateService) {
    this.tecnologiaForm = this.fb.group({
      nombre: ['', Validators.required],
      precio: ['', Validators.required],

      niveles: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    this.loadTecnologias();
  }

  loadTecnologias(): void {
    this.tecnologiaService.getAllTecnologias().subscribe(tecnologias => {
      this.tecnologias = tecnologias;
      console.log(this.tecnologias);
    });
  }

  get niveles(): FormArray {
    return this.tecnologiaForm.get('niveles') as FormArray;
  }

  addNivel(): void {
    const nivelForm = this.fb.group({
      level: ['', Validators.required], // Cambiado de 'nivel' a 'level'
      beneficio: ['', Validators.required],
      precio: ['', Validators.required],
    });
    this.niveles.push(nivelForm);
  }

  removeNivel(index: number): void {
    this.niveles.removeAt(index);
  }

  onSubmit(): void {
    if (this.tecnologiaForm.valid) {
      if (this.isEdit && this.editTecnologiaId) {
        this.tecnologiaService.updateTecnologia(this.editTecnologiaId, this.tecnologiaForm.value).subscribe(() => {
          this.loadTecnologias();
          this.resetForm();
        });
      } else {
        this.tecnologiaService.createTecnologia(this.tecnologiaForm.value).subscribe(() => {
          this.loadTecnologias();
          this.resetForm();
        });
      }
    }
  }

  editTecnologia(tecnologia: Tecnologia): void {
    this.tecnologiaForm.patchValue(tecnologia);
    this.editTecnologiaId = tecnologia.id;
    this.isEdit = true;

    // Cargar niveles en el FormArray
    this.niveles.clear();
    tecnologia.niveles.forEach((nivel: Nivel) => {
      const nivelForm = this.fb.group({
        level: [nivel.level, Validators.required], // Cambiado de 'nivel' a 'level'
        beneficio: [nivel.beneficio, Validators.required],
        precio: [nivel.precio, Validators.required] 
      });
      this.niveles.push(nivelForm);
    });
  }

  deleteTecnologia(id: number): void {
    this.tecnologiaService.deleteTecnologia(id).subscribe(() => {
      this.loadTecnologias();
    });
  }

  resetForm(): void {
    this.tecnologiaForm.reset();
    this.isEdit = false;
    this.editTecnologiaId = null;
    this.niveles.clear();
  }
}
