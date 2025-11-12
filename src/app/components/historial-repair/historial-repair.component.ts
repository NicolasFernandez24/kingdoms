import { Component, OnInit } from '@angular/core';
import { RepairsService } from '../../services/repairs.service';
import { UserServiceService } from '../../services/user-service.service';

@Component({
  selector: 'app-historial-repair',
  templateUrl: './historial-repair.component.html',
  styleUrls: ['./historial-repair.component.css']
})
export class HistorialRepairComponent implements OnInit {
  repairs: any[] = [];
  isLoading: boolean = true;
  error: string = '';
  usernameFilter: string = ''; // Campo para el filtro

  constructor(
    private repairsService: RepairsService,
    private userService: UserServiceService
  ) {}

  ngOnInit(): void {
    this.loadRepairs();
  }

  loadRepairs(): void {
    this.repairsService.getAllRepairs().subscribe(
      async (repairs) => {
        this.repairs = await Promise.all(
          repairs.map(async (repair: any) => {
            const user = await this.userService.getUserById(repair.user_id).toPromise();
            return {
              ...repair,
              username: user.username // Añade el nombre del usuario a cada reparación
            };
          })
        );
        this.isLoading = false;
      },
      (error) => {
        this.error = 'Error al cargar las reparaciones';
        this.isLoading = false;
      }
    );
  }

  filteredRepairs(): any[] {
    if (!this.usernameFilter) {
      return this.repairs; // Si no hay filtro, retorna todas las reparaciones
    }
    return this.repairs.filter(repair =>
      repair.username.toLowerCase().includes(this.usernameFilter.toLowerCase())
    );
  }
}
