import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-mejora-tecnologia',
  templateUrl: './mejora-tecnologia.component.html',
  styleUrls: ['./mejora-tecnologia.component.css']
})
export class MejoraTecnologiaComponent {
  constructor(
    public dialogRef: MatDialogRef<MejoraTecnologiaComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any // Aceptar datos del modal
  ) {}

  onNoClick(): void {
    this.dialogRef.close(); // Cerrar el modal sin guardar cambios
  }

  confirmarMejora(): void {
    this.dialogRef.close({ nuevoNivel: this.data.siguienteNivel }); // Cerrar el modal y pasar el nuevo nivel
  }
}
