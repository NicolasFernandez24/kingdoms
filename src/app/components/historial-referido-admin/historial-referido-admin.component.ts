import { Component, OnInit } from '@angular/core';
import { ReferidosService } from '../../services/referidos.service';
export interface Referido {
  id: number;
  referido_id: number;
  referidor_id: number;
  grado: string; // 'Silver', 'Gold', 'VIP'
  referido_name: string; // Nombre del referido
  referidor_name: string; // Nombre del referidor
}

@Component({
  selector: 'app-historial-referido-admin',
  templateUrl: './historial-referido-admin.component.html',
  styleUrls: ['./historial-referido-admin.component.css']
})
export class HistorialReferidoAdminComponent implements OnInit {
  referidores: any[] = []; // Lista de usuarios referidores
  isModalOpen = false; // Control del modal
  selectedReferidor: any; // Referidor seleccionado
  referidosDetails: any = { silver: [], gold: [], vip: [] }; // Detalles de los referidos

  constructor(private referidosService: ReferidosService) {}

  ngOnInit(): void {
    this.loadReferidores();
  }

  loadReferidores(): void {
    this.referidosService.getAllReferidos().subscribe(data => {
      this.referidores = data; // Suponiendo que el API devuelve un array de referidores
      console.log(this.referidores);
    });
  }

  openModal(referidorId: number): void {
    this.isModalOpen = true;
    this.selectedReferidor = this.referidores.find(r => r.referidor_id === referidorId);
    this.loadReferidosDetails(referidorId);
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.selectedReferidor = null;
    this.referidosDetails = { silver: [], gold: [], vip: [] }; // Reinicia los detalles
  }

  loadReferidosDetails(referidorId: number): void {
    this.referidosService.getReferidosDetalleByReferidor(referidorId).subscribe(data => {
      // Suponiendo que el API devuelve un objeto con los referidos diferenciados por grado
      console.log(data)
      this.referidosDetails = {
        silver: data.filter((referido: Referido) => referido.grado === 'silver'),
        gold: data.filter((referido: Referido) => referido.grado === 'gold'),
        vip: data.filter((referido: Referido) => referido.grado === 'vip')
      };
    });
  }
}
