import { Component, OnInit } from '@angular/core';
import { AllianceService } from '../../services/alliance-service.service';

@Component({
  selector: 'app-movimiento-aporte',
  templateUrl: './movimiento-aporte.component.html',
  styleUrls: ['./movimiento-aporte.component.css']
})
export class MovimientoAporteComponent implements OnInit {
  donations: any[] = [];
  filteredDonations: any[] = [];
  searchUsername: string = '';
  searchAllianceName: string = '';

  constructor(private allianceService: AllianceService) {}

  ngOnInit(): void {
    this.getDonations();
  }

  // Obtener todas las donaciones
  getDonations(): void {
    this.allianceService.getAllDonations().subscribe((data: any) => {

      this.donations = data;
      this.filteredDonations = data;
    });
  }

  // Filtrar donaciones por nombre de usuario o nombre de alianza
  filterDonations() {
    this.filteredDonations = this.donations.filter(donation => {
      // Verificar que los valores no sean undefined
      const username = donation.user_name ? donation.user_name.toLowerCase() : '';
      const allianceName = donation.alliance_name ? donation.alliance_name.toLowerCase() : '';
  
      const searchUsername = this.searchUsername ? this.searchUsername.toLowerCase() : '';
      const searchAllianceName = this.searchAllianceName ? this.searchAllianceName.toLowerCase() : '';
  
      return username.includes(searchUsername) && allianceName.includes(searchAllianceName);
    });
  }
  
}
