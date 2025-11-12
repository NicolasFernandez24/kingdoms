import { Component, OnInit } from '@angular/core';
import { LandsService } from '../../services/lands-service.service';

@Component({
  selector: 'app-purchase-history',
  templateUrl: './purchase-history.component.html',
  styleUrls: ['./purchase-history.component.css']
})
export class PurchaseHistoryComponent implements OnInit {
  purchaseHistory: any[] = [];
  filteredPurchases: any[] = [];
  searchTerm: string = '';

  constructor(private landsService: LandsService) {}

  ngOnInit(): void {
    this.landsService.getPurchaseHistory().subscribe(data => {
      console.log(data)
      this.purchaseHistory = data;
      this.filteredPurchases = this.purchaseHistory; // Inicializa el filtrado
    });
  }

  filterPurchases(): void {
    const searchTermLower = this.searchTerm.toLowerCase();
    this.filteredPurchases = this.purchaseHistory.filter(purchase =>
      purchase.username && purchase.username.toLowerCase().includes(searchTermLower)
    );
  }
}
