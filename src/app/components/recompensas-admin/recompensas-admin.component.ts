import { Component, OnInit } from '@angular/core';
import { ReferidosService } from '../../services/referidos.service';

@Component({
  selector: 'app-recompensas-admin',
  templateUrl: './recompensas-admin.component.html',
  styleUrls: ['./recompensas-admin.component.css']
})
export class RecompensasAdminComponent implements OnInit {
  recompensas: any[] = [];

  constructor(private referidosService: ReferidosService) {}

  ngOnInit(): void {
    this.loadRecompensas();
  }

  loadRecompensas(): void {
    this.referidosService.getAllRecompensasReferidosUser().subscribe(
      data => {
        this.recompensas = data;
      },
      error => {
        console.error('Error al cargar las recompensas', error);
      }
    );
  }
}
