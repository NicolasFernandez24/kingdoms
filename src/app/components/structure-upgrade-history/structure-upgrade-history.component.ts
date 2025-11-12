import { Component, OnInit } from '@angular/core';
import { UserStructureService } from '../../services/user-structure.service';

@Component({
  selector: 'app-structure-upgrade-history',
  templateUrl: './structure-upgrade-history.component.html',
  styleUrls: ['./structure-upgrade-history.component.css']
})
export class StructureUpgradeHistoryComponent implements OnInit {
  upgrades: any[] = [];
  filteredUpgrades: any[] = [];
  searchTerm: string = '';
  filterInput: string = '';  // Inicializa aquí
  constructor(private userStructureService: UserStructureService) {}

  ngOnInit(): void {
    this.getAllUpgradeHistory();
  }

  getAllUpgradeHistory(): void {
    this.userStructureService.getStructureUpgradeHistory().subscribe((data) => {
      this.upgrades = data;
      this.filteredUpgrades = data;
    });
  }

  filterUpgrades() {
    const filterValue = this.filterInput ? this.filterInput.toLowerCase() : ''; // Asegúrate de que filterInput esté definido
    this.filteredUpgrades = this.upgrades.filter(upgrade => 
        upgrade.username.toLowerCase().includes(filterValue) || 
        upgrade.structure_type.toLowerCase().includes(filterValue)
    );
}

}
