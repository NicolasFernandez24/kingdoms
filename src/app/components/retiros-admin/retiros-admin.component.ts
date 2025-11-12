import { Component, OnInit } from '@angular/core';
import { WithdrawalRequestService } from '../../services/withdrawal-request.service';
import { UserServiceService } from '../../services/user-service.service';
import { Time } from '@angular/common';

export interface WithdrawalRequest {
  id: number;
  user_id: number;
  requested_amount: number;
  status: 'pending' | 'approved' | 'rejected';
  responseMessage?: string;
  request_date: Time;
  username?: string; // Campo para almacenar el nombre del usuario
  wallet:string;
}


@Component({
  selector: 'app-retiros-admin',
  templateUrl: './retiros-admin.component.html',
  styleUrls: ['./retiros-admin.component.css']
})
export class RetirosAdminComponent implements OnInit {
  withdrawalRequests: WithdrawalRequest[] = [];
  filteredRequests: WithdrawalRequest[] = [];
  selectedRequest: WithdrawalRequest | null = null;
  responseMessage: string = '';
  searchTerm: string = ''; // Para almacenar el término de búsqueda

  constructor(
    private withdrawalRequestService: WithdrawalRequestService,
    private userService: UserServiceService// Asegúrate de tener este servicio
  ) {}

  ngOnInit(): void {
    this.loadWithdrawalRequests();
  }

  loadWithdrawalRequests() {
    this.withdrawalRequestService.getAllWithdrawalRequests().subscribe(requests => {
      this.withdrawalRequests = requests;
  
      // Para cada solicitud, obten el nombre del usuario
      this.withdrawalRequests.forEach(request => {
        this.userService.getUserById(request.user_id).subscribe(user => {
          request.username = user.username; // Asumiendo que la respuesta tiene un campo "name"
          request.wallet =user.wallet_metamask_bsc;
        });
      });
  
      this.filteredRequests = this.withdrawalRequests; // Inicialmente, mostrar todas las solicitudes
    });
  }
  

  filterRequests() {
    const term = this.searchTerm.toLowerCase();
    this.filteredRequests = this.withdrawalRequests.filter(request => {
      return request.username && request.username.toLowerCase().includes(term);
    });
  }
  confirmRequest(request: WithdrawalRequest, status: 'approved' | 'rejected', responseMessage: string) {
    this.withdrawalRequestService.updateWithdrawalRequest(request.id, { status, response_message: responseMessage }).subscribe(() => {
      this.loadWithdrawalRequests(); // Recarga la lista después de la actualización
    });
  }

  selectRequest(request: WithdrawalRequest) {
    this.selectedRequest = request;
  }

  deleteRequest(id: number) {
    // Método para eliminar una solicitud
    this.withdrawalRequestService.deleteWithdrawalRequest(id).subscribe(() => {
      this.loadWithdrawalRequests(); // Recargar la lista después de eliminar
    });
  }
}
