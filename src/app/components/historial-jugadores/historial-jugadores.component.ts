import { Component, OnInit } from '@angular/core';
import { UserServiceService } from '../../services/user-service.service';

@Component({
  selector: 'app-historial-jugadores',
  templateUrl: './historial-jugadores.component.html',
  styleUrls: ['./historial-jugadores.component.css']
})
export class HistorialJugadoresComponent implements OnInit {
  users: any[] = [];
  filteredUsers: any[] = [];
  searchTerm: string = '';
  sortOrder: 'asc' | 'desc' = 'asc';

  constructor(private userService: UserServiceService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.userService.getUsers().subscribe((data: any[]) => {
      this.users = data;
      this.filteredUsers = this.users;
      this.sortUsers();
    });
  }

  // Función para filtrar por nombre de usuario, email o wallet
  filterUsers(): void {
    const searchTermLower = this.searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(user =>
      (user.username && user.username.toLowerCase().includes(searchTermLower)) ||
      (user.email && user.email.toLowerCase().includes(searchTermLower)) ||
      (user.wallet_metamask_bsc && user.wallet_metamask_bsc.toLowerCase().includes(searchTermLower))
    );
    this.sortUsers();
}


  sortUsers(): void {
    this.filteredUsers.sort((a, b) => {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      return this.sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }
}
