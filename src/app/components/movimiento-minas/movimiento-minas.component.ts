import { Component, OnInit } from '@angular/core';
import { AllianceMinesService } from '../../services/alliance-mines.service';

@Component({
  selector: 'app-movimiento-minas',
  templateUrl: './movimiento-minas.component.html',
  styleUrls: ['./movimiento-minas.component.css']
})
export class MovimientoMinasComponent implements OnInit {
  allianceMineOwners: any[] = [];
  filteredMineOwners: any[] = [];
  filterAllianceName: string = '';

  constructor(private allianceMinesService: AllianceMinesService) { }

  ngOnInit(): void {
    this.loadAllianceMineOwners();
  }

  // Cargar todos los registros de alliance_mine_owners
  loadAllianceMineOwners() {
    this.allianceMinesService.getAllMineOwners().subscribe(data => {
      this.allianceMineOwners = data;
      this.filteredMineOwners = this.allianceMineOwners;
    });
  }

  // Filtrar por el nombre de la alianza
  filterByAllianceName() {
    this.filteredMineOwners = this.allianceMineOwners.filter(owner =>
      owner.alliance_name.toLowerCase().includes(this.filterAllianceName.toLowerCase())
    );
  }
}
