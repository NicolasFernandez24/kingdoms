import { Component, OnInit } from '@angular/core';
import { AdminService } from '../../services/admin-service.service';
import { PageButtonService } from '../../services/page-button.service';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  activeSection: string = 'historial';
  activeHistorial: string = 'jugadores'; 
  activeEstructuras: string = 'ver_estructuras'; // Para gestionar estructuras
  selectedEstructuraId: number | null = null; // ID de la estructura seleccionada
  selectedNivelId: number | null = null; // ID del nivel seleccionado
  activeStructureUpgrade: string = 'levels';
  activeTecnologias: string = 'ver_tecnologias'; // Para gestionar tecnologías
  selectedTecnologiaId: number | null = null; // ID de la tecnología seleccionada
  isAlianzaEnabled = false;
  activeMovimientoAlianzas: string = 'minas';
  isMinaAlianzasEnabled = false;
  isTecnologiasEnabled = false;
  isrecursosEnabled=false;

  isMovimientoAlianzasActive: boolean = false;
  constructor(
    private adminService: AdminService,
    private pageButtonService: PageButtonService
  ) {}

  ngOnInit(): void {
    // Cargar el estado de los botones cuando el componente se inicializa
    this.loadOptionStatuses();
  }

  setActiveSection(section: string) {
    this.activeSection = section;
    // Resetear sub-secciones cuando se cambia de sección principal
    if (section !== 'estructuras') {
      this.resetEstructuras();
    }
    if (section !== 'tecnologias') {
      this.resetTecnologias();
    }
  }

  setActiveHistorial(historial: string) {
    this.activeHistorial = historial;
  }
  setActiveMovimientoAlianzas(movimiento: string) {
    this.activeMovimientoAlianzas = movimiento;
  }
  setActiveEstructuras(estructura: string, id?: number) {
    console.log(`Setting active estructura: ${estructura}, ID: ${id}`);
    this.activeEstructuras = estructura;
    this.selectedEstructuraId = id ?? null;
  }
  toggleMovimientoAlianzas() {
    this.isMovimientoAlianzasActive = !this.isMovimientoAlianzasActive; // Alterna la visibilidad de las opciones
    if (this.isMovimientoAlianzasActive) {
        this.activeMovimientoAlianzas = 'minas'; // Establece la opción por defecto cuando se abre
    }
}

  
  setActiveStructureUpgrade(upgrade: string, id?: number) {
    console.log(`Setting active structure upgrade: ${upgrade}, ID: ${id}`);
    this.activeStructureUpgrade = upgrade;
    this.selectedNivelId = id ?? null;
  }

  setActiveTecnologias(tecnologia: string, id?: number) {
    console.log(`Setting active tecnologia: ${tecnologia}, ID: ${id}`);
    this.activeTecnologias = tecnologia;
    this.selectedTecnologiaId = id ?? null;
  }
  
  resetEstructuras() {
    this.activeEstructuras = 'ver_estructuras';
    this.selectedEstructuraId = null;
    this.selectedNivelId = null;
    this.activeStructureUpgrade = 'levels';
  }

  resetTecnologias() {
    this.activeTecnologias = 'ver_tecnologias';
    this.selectedTecnologiaId = null;
  }

  logout() {
    this.adminService.logout();
  }

  // Cargar los estados de los botones
  loadOptionStatuses() {
    this.pageButtonService.getButtonByName('alianza').subscribe(button => this.isAlianzaEnabled = button.is_enabled);
    this.pageButtonService.getButtonByName('minas').subscribe(button => this.isMinaAlianzasEnabled = button.is_enabled);
    this.pageButtonService.getButtonByName('tecnologias').subscribe(button => this.isTecnologiasEnabled = button.is_enabled);
    this.pageButtonService.getButtonByName('recursos').subscribe(button => this.isrecursosEnabled = button.is_enabled);
  }

  // Alternar el estado de un botón
  toggleOption(option: string) {
    let isEnabled = false;
    switch (option) {
      case 'alianza':
        isEnabled = this.isAlianzaEnabled;
        break;
      case 'minas':
        isEnabled = this.isMinaAlianzasEnabled;
        break;
      case 'tecnologias':
        isEnabled = this.isTecnologiasEnabled;
        break;
        case 'recursos':
        isEnabled = this.isrecursosEnabled;
        break;
    }

    // Cambiar el estado del botón
    this.pageButtonService.getButtonByName(option).subscribe(button => {
      const newStatus = !isEnabled;
      this.pageButtonService.updateButton(button.id, { button_name: option, is_enabled: newStatus }).subscribe(() => {
        // Actualizar los estados tras la operación
        this.loadOptionStatuses();
      });
    });
  }
}
