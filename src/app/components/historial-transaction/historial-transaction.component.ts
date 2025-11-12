import { Component, OnInit } from '@angular/core';
import { TransactionService } from '../../services/transaction.service';
@Component({
  selector: 'app-transaction-historial',
  templateUrl: './historial-transaction.component.html',
  styleUrls: ['./historial-transaction.component.css']
})
export class TransactionHistorialComponent implements OnInit {
  transactions: any[] = [];
  filteredTransactions: any[] = [];
  searchTerm: string = '';
  sortOrder: 'asc' | 'desc' = 'asc';

  constructor(private transactionService: TransactionService) {}

  ngOnInit(): void {
    this.loadTransactions();
  }

  loadTransactions(): void {
    this.transactionService.getTransactions().subscribe((data: any[]) => {
      this.transactions = data;
      this.filteredTransactions = this.transactions;
      this.sortTransactions();
    });
  }

  filterTransactions(): void {
    this.filteredTransactions = this.transactions.filter(transaction =>
      transaction.user.username.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
    this.sortTransactions();
  }

  sortTransactions(): void {
    this.filteredTransactions.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return this.sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }
}
