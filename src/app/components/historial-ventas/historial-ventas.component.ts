import { Component, OnInit } from '@angular/core';
import { SalesService } from '../../services/sales.service';
import { ResourcesService } from '../../services/resources.service';
import { UserServiceService } from '../../services/user-service.service';

@Component({
  selector: 'app-historial-ventas',
  templateUrl: './historial-ventas.component.html',
  styleUrls: ['./historial-ventas.component.css']
})
export class HistorialVentasComponent implements OnInit {
  sales: any[] = [];
  resources: any = {};
  users: any = {};
  isLoading = true;
  error: string | null = null;
  usernameFilter: string = ''; // Propiedad para el filtro por nombre de usuario

  constructor(
    private saleService: SalesService,
    private resourceService: ResourcesService,
    private userService: UserServiceService
  ) {}

  ngOnInit(): void {
    this.loadSales();
  }

  loadSales(): void {
    this.saleService.getSales().subscribe(
      (data: any[]) => {
        this.sales = data;
        this.loadResourcesAndUsers();
      },
      (error) => {
        this.error = 'Error al cargar las ventas';
        this.isLoading = false;
      }
    );
  }

  loadResourcesAndUsers(): void {
    const resourceIds = [...new Set(this.sales.map(sale => sale.resource_id))];
    const userIds = [...new Set(this.sales.map(sale => sale.user_id))];
    
    const resourceObservables = resourceIds.map(id => this.resourceService.getResourceById(id));
    const userObservables = userIds.map(id => this.userService.getUserById(id));

    Promise.all([
      Promise.all(resourceObservables.map(obs => obs.toPromise())),
      Promise.all(userObservables.map(obs => obs.toPromise()))
    ])
      .then(([resources, users]) => {
        this.resources = resources.reduce((acc, resource) => {
          acc[resource.id] = resource;
          return acc;
        }, {});
        
        this.users = users.reduce((acc, user) => {
          acc[user.id] = user;
          return acc;
        }, {});

        this.isLoading = false;
      })
      .catch(() => {
        this.error = 'Error al cargar los datos de recursos o usuarios';
        this.isLoading = false;
      });
  }

  // Método para filtrar las ventas por nombre de usuario
  filteredSales(): any[] {
    return this.sales.filter(sale => 
      this.users[sale.user_id]?.username?.toLowerCase().includes(this.usernameFilter.toLowerCase())
    );
  }
}
