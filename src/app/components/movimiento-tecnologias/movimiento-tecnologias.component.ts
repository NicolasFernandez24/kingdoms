import { Component, OnInit } from '@angular/core';
import { TechnologiesService } from '../../services/technologies.service';

@Component({
  selector: 'app-movimiento-tecnologias',
  templateUrl: './movimiento-tecnologias.component.html',
  styleUrls: ['./movimiento-tecnologias.component.css'],
})
export class MovimientoTecnologiasComponent implements OnInit {
  allianceTechnologies: any[] = [];
  allianceTechnologyUpgrades: any[] = [];
  filterAlliance: string = '';
  filterTechnology: string = '';
  filterAllianceUpgrade: string = '';
  filterTechnologyUpgrade: string = '';

  constructor(private technologiesService: TechnologiesService) {}

  ngOnInit(): void {
    this.loadAllianceTechnologies();
    this.loadAllianceTechnologyUpgrades();
  }

  loadAllianceTechnologies(): void {
    this.technologiesService.getAllAllianceTechnologies().subscribe(data => {
      this.allianceTechnologies = data;
    });
  }

  loadAllianceTechnologyUpgrades(): void {
    this.technologiesService.getAllAllianceTechnologyUpgrades().subscribe(data => {
      this.allianceTechnologyUpgrades = data;
    });
  }

  get filteredAllianceTechnologies() {
    return this.allianceTechnologies.filter(tech => {
      return (
        tech.alliance_name.toLowerCase().includes(this.filterAlliance.toLowerCase()) &&
        tech.technology_name.toLowerCase().includes(this.filterTechnology.toLowerCase())
      );
    });
  }

  get filteredAllianceTechnologyUpgrades() {
    return this.allianceTechnologyUpgrades.filter(upgrade => {
      return (
        upgrade.alliance_name.toLowerCase().includes(this.filterAllianceUpgrade.toLowerCase()) &&
        upgrade.technology_name.toLowerCase().includes(this.filterTechnologyUpgrade.toLowerCase())
      );
    });
  }
}
