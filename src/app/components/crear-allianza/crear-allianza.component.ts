import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';  
import { AllianceService } from '../../services/alliance-service.service';
import { UserServiceService } from '../../services/user-service.service';
import { GameSettingsService } from '../../services/game-settings.service';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'app-crear-allianza',
  templateUrl: './crear-allianza.component.html',
  styleUrls: ['./crear-allianza.component.css']
})
export class CrearAllianzaComponent implements OnInit {
  userId: number = 0;
  user: any = {};
  allianceName: string = '';
  allianceDescription: string = '';
  contribution: number = 0;
  
  alertMessage: string = '';
  showAlert: boolean = false;
  allianceCost: number = 0;
  existingAlliance: boolean = false;
  nameAvailable: boolean = true;
  
  frames: string[] = ['1.0.png', '1.1.png', '1.2.png','1.3.png','1.4.png', '2.0.png', '2.1.png' , '2.2.png', '2.3.png', '2.4.png ','3.0.png', '3.1.png', '3.2.png', '3.3.png', '3.4.png']; // Lista de marcos
  selectedFrame: string = ''; // Marco seleccionado
  previewImage: string | ArrayBuffer | null = null; // Para la vista previa de la imagen
  
  isLoading: boolean = false; // Añadido: para controlar el loader

  constructor(
    private allianceService: AllianceService,
    private userService: UserServiceService,
    private gameSettingsService: GameSettingsService,
    public router: Router ,
    private translate: TranslateService,
  ) {  translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.userId = Number(localStorage.getItem('user_id'));
    if (this.userId) {
      this.loadUser();
    }
    this.loadAllianceCost();
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  loadUser(): void {
    if (this.userId) {
      this.userService.getUserById(this.userId).subscribe(user => {
        this.user = user;
      });
    }
  }

  // Método para seleccionar un marco
  selectFrame(frame: string): void {
    this.selectedFrame = frame; // Asignar el marco seleccionado
  }

  loadAllianceCost(): void {
    this.gameSettingsService.getSettingByName('precio allianza').subscribe(cost => {
      this.allianceCost = parseFloat(cost);
    });
  }

  checkAllianceNameAvailability(): void {
    this.allianceService.getAllianceByName(this.allianceName).subscribe(response => {
      this.nameAvailable = response.nameAvailable;
    });
  }

  onImageSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.previewImage = reader.result; // Guardar la imagen seleccionada para la vista previa
      };
      reader.readAsDataURL(file);
    }
  }

  createAlliance(): void {
    if (!this.nameAvailable) {
      this.alertMessage = 'El nombre de la alianza ya está en uso.';
      this.showAlert = true;
      return;
    }

    if (this.user.balance_silver < this.allianceCost) {
      this.alertMessage = `No tienes suficiente dinero para crear una alianza. El costo es ${this.allianceCost} Silver Coins.`;
      this.showAlert = true;
      return;
    }

    this.isLoading = true; // Iniciar el loader

    const newAlliance = {
      user_id: this.userId,
      name: this.allianceName,
      description: this.allianceDescription,
      aporte: this.conversionPercentageToDecimal(this.contribution),
      imagen: this.previewImage, // Asegúrate de enviar la imagen
      marco: this.selectedFrame // Enviar el marco seleccionado
    };

    this.allianceService.createAlliance(newAlliance).subscribe(response => {
      this.isLoading = false; // Detener el loader
      const allianceId = response.id;
      this.addFounderToAlliance(allianceId);
    }, error => {
      this.isLoading = false; // Detener el loader en caso de error
      this.alertMessage = 'Hubo un error al crear la alianza.';
      this.showAlert = true;
    });
  }

  addFounderToAlliance(allianceId: number): void {
    const member = {
      alliance_id: allianceId,
      user_id: this.userId,
      role: 'leader'
    };

    this.allianceService.addAllianceMember(allianceId, member).subscribe(() => {
      this.alertMessage = 'Alianza creada exitosamente.';
      this.showAlert = true;

      setTimeout(() => {
        this.router.navigate(['/home']);  
      }, 3000);
      
    }, error => {
      this.alertMessage = 'Hubo un error al asignar el rol de fundador.';
      this.showAlert = true;
    });
  }

  conversionPercentageToDecimal(percentage: number): number {
    return percentage / 100;
  }
}
