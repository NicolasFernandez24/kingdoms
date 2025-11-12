import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { StructuresService } from '../../services/structure.service';


@Component({
  selector: 'app-ver-estructuras',
  templateUrl: './ver-estructuras.component.html',
  styleUrls: ['./ver-estructuras.component.css']
})
export class VerEstructurasComponent implements OnInit {
  estructuras: any[] = [];
  
  @Output() viewLevels = new EventEmitter<number>();
  @Output() editStructure = new EventEmitter<number>();

  constructor(private structureService: StructuresService) {}

  ngOnInit(): void {
    this.obtenerEstructuras();
  }

  obtenerEstructuras(): void {
    this.structureService.getAllStructures().subscribe(
      (data: any[]) => {
        this.estructuras = data;
      },
      (error) => {
        console.error('Error al obtener las estructuras', error);
      }
    );
  }

  verNiveles(estructuraId: number): void {
    this.viewLevels.emit(estructuraId);
  }

  editarEstructura(estructuraId: number): void {
    this.editStructure.emit(estructuraId);
  }
}
