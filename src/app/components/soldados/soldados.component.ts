import { Component, OnInit } from '@angular/core';
import { SoldadosService } from '../../services/soldados-service.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-soldados',
  templateUrl: './soldados.component.html',
  styleUrls: ['./soldados.component.css']
})
export class SoldadosComponent implements OnInit {
  soldados: any[] = [];
  newSoldado: any = {
    tipo: '',
    fuerza: null,
    vida: null,
    precio: null
  };
  editingSoldadoId: number | null = null; // Variable para almacenar el ID del soldado que se está editando

  constructor(private soldadosService: SoldadosService, private router: Router) {}

  ngOnInit(): void {
    this.getSoldados();
  }

  getSoldados(): void {
    this.soldadosService.getAllSoldados().subscribe(
      (data) => {
        this.soldados = data;
      },
      (error) => {
        console.error('Error fetching soldados', error);
      }
    );
  }

  editSoldado(soldadoId: number): void {
    // Buscar el soldado por ID y cargar sus datos en el formulario
    const soldadoToEdit = this.soldados.find(soldado => soldado.id === soldadoId);
    if (soldadoToEdit) {
      this.newSoldado = { ...soldadoToEdit }; // Clonar el objeto del soldado
      this.editingSoldadoId = soldadoId; // Almacenar el ID del soldado que se está editando
    }
  }

  saveSoldado(): void {
    if (this.editingSoldadoId) {
      // Actualizar el soldado existente
      this.newSoldado.id=this.editingSoldadoId
      this.soldadosService.updateSoldado(this.editingSoldadoId, this.newSoldado).subscribe(
        () => {
          this.getSoldados(); // Refresh the list
          this.resetForm(); // Reset the form
        },
        (error) => {
          console.error('Error updating soldado', error);
        }
      );
    } else {
      // Crear un nuevo soldado
      this.soldadosService.addSoldado(this.newSoldado).subscribe(
        () => {
          this.getSoldados(); // Refresh the list
          this.resetForm(); // Reset the form
        },
        (error) => {
          console.error('Error creating soldado', error);
        }
      );
    }
  }

  deleteSoldado(soldadoId: number): void {
    if (confirm('¿Estás seguro de que quieres eliminar este soldado?')) {
      this.soldadosService.deleteSoldado(soldadoId).subscribe(
        () => {
          this.getSoldados(); // Refresh the list
        },
        (error) => {
          console.error('Error deleting soldado', error);
        }
      );
    }
  }

  resetForm(): void {
    this.newSoldado = { tipo: '', fuerza: null, vida: null, precio: null }; // Reset the form
    this.editingSoldadoId = null; // Clear the editing ID
  }
}
