import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ReferidosService } from '../../services/referidos.service';

@Component({
  selector: 'app-recompensas',
  templateUrl: './recompensas.component.html',
  styleUrls: ['./recompensas.component.css']
})
export class RecompensasComponent implements OnInit {
  recompensas: any[] = [];
  recompensaForm: FormGroup;
  editingRecompensa: any = null;

  // Tipos de recompensas limitados
  tiposRecompensas = [
    { value: 'Guerrero', label: 'Guerreros' },
    { value: 'Arquero', label: 'Arqueros' },
    { value: 'Mago', label: 'Magos' },
    { value: 'Silver Coin', label: 'Silver Coin' },
    { value: 'Royal Gold', label: 'Royal Gold' },
    { value: 'Gold nugget', label: 'Gold Nugget' },
    { value: 'Esmeralad', label: 'Esmeralds' },
    { value: 'Sapphire', label: 'Sapphire' },
    { value: 'Ruby', label: 'Ruby' }
  ];

  grados = [
    { value: 'silver', label: 'Silver' },
    { value: 'gold', label: 'Gold' },
    { value: 'vip', label: 'VIP' }
  ];

  constructor(private referidosService: ReferidosService, private fb: FormBuilder) {
    this.recompensaForm = this.fb.group({
      cantidad: ['', [Validators.required, Validators.min(1)]],
      recompensa: ['', Validators.required],
      referidos: ['', [Validators.required, Validators.min(0)]],
      grado: ['', Validators.required] // Nuevo campo para grado
    });
  }

  ngOnInit(): void {
    this.loadRecompensas();
  }

  loadRecompensas(): void {
    this.referidosService.getAllRecompensas().subscribe(
      (data: any) => {
        this.recompensas = data.sort(this.sortByGradoAndReferidos);
      },
      (error) => {
        console.error('Error fetching recompensas', error);
      }
    );
  }

  onSubmit(): void {
    if (this.recompensaForm.valid) {
      const recompensa = this.recompensaForm.value;

      if (this.editingRecompensa) {
        this.referidosService.updateRecompensa(this.editingRecompensa.id, recompensa).subscribe(
          () => {
            this.loadRecompensas();
            this.resetForm();
          },
          (error) => {
            console.error('Error updating recompensa', error);
          }
        );
      } else {
        this.referidosService.createRecompensa(recompensa).subscribe(
          () => {
            this.loadRecompensas();
            this.resetForm();
          },
          (error) => {
            console.error('Error creating recompensa', error);
          }
        );
      }
    }
  }

  editRecompensa(recompensa: any): void {
    this.editingRecompensa = recompensa;
    this.recompensaForm.patchValue(recompensa);
  }

  resetForm(): void {
    this.editingRecompensa = null;
    this.recompensaForm.reset();
  }

  deleteRecompensa(id: number): void {
    this.referidosService.deleteRecompensa(id).subscribe(
      () => {
        this.loadRecompensas();
      },
      (error) => {
        console.error('Error deleting recompensa', error);
      }
    );
  }

  // Método para ordenar por grado y luego por referidos
  private sortByGradoAndReferidos(a: { grado: 'silver' | 'gold' | 'vip'; referidos: number }, b: { grado: 'silver' | 'gold' | 'vip'; referidos: number }): number {
    const gradoOrder: { [key: string]: number } = { 'silver': 1, 'gold': 2, 'vip': 3 };
    return (
      gradoOrder[a.grado] - gradoOrder[b.grado] ||
      a.referidos - b.referidos
    );
  }
  
}
