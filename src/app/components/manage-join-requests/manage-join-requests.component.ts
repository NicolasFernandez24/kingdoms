import { Component, OnInit } from '@angular/core';
import { AllianceJoinRequestService } from '../../services/alliance-join-request.service';
import { AllianceService } from '../../services/alliance-service.service';
import { UserServiceService } from '../../services/user-service.service';
import { LandsService } from '../../services/lands-service.service';
import { Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'app-manage-join-requests',
  templateUrl: './manage-join-requests.component.html',
  styleUrls: ['./manage-join-requests.component.css']
})
export class ManageJoinRequestsComponent implements OnInit {
  joinRequests: any[] = [];
  allianceId: number = 1; // Asigna aquí el ID de la alianza actual

  constructor(
    private allianceJoinRequestService: AllianceJoinRequestService,
    private allianceService: AllianceService,
    private userService: UserServiceService,
    private landsService: LandsService,
    private router: Router,
    private route: ActivatedRoute ,
    private translate: TranslateService,
  ) { translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.getJoinRequests();
  }

  navigateToAlliance() {
    this.router.navigate(['/alliances']); // Ajusta esta ruta según tu aplicación
  }

  getJoinRequests() {
    const allianceId = this.route.snapshot.paramMap.get('id'); // Obtener el ID de la alianza
    if (allianceId) {
        const parsedAllianceId = Number(allianceId); // Convertir a número
        this.allianceJoinRequestService.getRequestsByAllianceId(parsedAllianceId).subscribe(
            (requests: any[]) => {
                this.joinRequests = requests;

                // Hacer las peticiones para obtener datos adicionales
                this.joinRequests.forEach(request => {
                    this.userService.getUserById(request.user_id).subscribe(user => {
                        request.user = {
                            username: user.username,
                            balance_silver: parseFloat(user.balance_silver),
                            balance_royal_gold: parseFloat(user.balance_royal_gold)
                        };
                    });

                    this.landsService.getUserLandsByUserId(request.user_id).subscribe(
                        lands => {
                            request.landCount = lands.length; // Contar las tierras que posee
                        },
                        error => {
                            if (error.status === 404) {
                                request.landCount = 0; // Establecer landCount en 0 si no se encontraron tierras
                            } else {
                                console.error('Error al obtener tierras del usuario:', error);
                            }
                        }
                    );
                });
            },
            error => {
                if (error.status === 404) {
                    console.log('No se encontraron solicitudes para esta alianza');
                    this.joinRequests = []; // Establecer joinRequests en un array vacío si no se encontraron solicitudes
                } else {
                    console.error('Error al obtener solicitudes de unión:', error);
                }
            }
        );
    }
}

switchLanguage(lang: string) {
  this.translate.use(lang); // Cambia el idioma
}
  acceptRequest(request: any) {
    const newMember = { user_id: request.user_id, role: 'member' };
    this.allianceService.addAllianceMember(request.alliance_id, newMember).subscribe(() => {
      // Eliminar todas las solicitudes del usuario
      this.allianceJoinRequestService.deleteRequestsByUserId(request.user_id).subscribe(() => {
        console.log('Todas las solicitudes del usuario han sido eliminadas');
        this.getJoinRequests(); // Refrescar la lista
      });
    });
  }

  rejectRequest(requestId: number) {
    this.allianceJoinRequestService.deleteRequest(requestId).subscribe(() => {
      console.log('Solicitud rechazada y eliminada');
      this.getJoinRequests(); // Refrescar la lista
    });
  }
  
}
