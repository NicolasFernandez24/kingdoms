import { Component, OnInit } from '@angular/core';
import { AllianceService } from '../../services/alliance-service.service';
import { UserServiceService } from '../../services/user-service.service';
import { AllianceMinesService } from '../../services/alliance-mines.service';
import { TechnologiesService } from '../../services/technologies.service';
interface Alliance {
  id?:number;
  name: string;
  description: string;
  balance_silver_coin: number;
  balance_royal_gold:number;
  aporte: number;
  donation_unlocked: number;
  imagen?:string
}
@Component({
  selector: 'app-alliances',
  templateUrl: './alliance.component.html',
  styleUrls: ['./alliance.component.css']
})
export class AlliancesAdminComponent implements OnInit {
  alliances: any[] = [];
  members: any[] = [];
  users: any[] = [];
  filteredUsers: any[] = [];
  selectedUser: any = null;
  newAlliance: Alliance = {
    name: '',
    description: '',
    balance_silver_coin: 0,
    balance_royal_gold:0,
    aporte: 0,
    donation_unlocked: 0
  };
  selectedAlliance: any = null;
  isEditing = false;
  searchTerm = '';
  newMember = { user_id: '' ,role:''};
  allMines: any[] = []; // Lista de todas las minas disponibles
  selectedMineId: number | null = null; 
  isAssigningTechnology: boolean = false;
  isAssigningMine = false; // Estado para mostrar el modal de asignación de minas
  availableTechnologies: any[] = [];
  allianceTechnologies: any[] = [];
  selectedTechnologyId: number | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  constructor(private allianceService: AllianceService, private userService: UserServiceService,private allianceMinesService:AllianceMinesService, private technologiesService: TechnologiesService) {}

  ngOnInit(): void {
    this.loadAlliances();
    this.loadUsers();
    this.loadAllMines();
    this.loadAllMembers()
  }

  loadAlliances(): void {
    this.allianceService.getAlliances().subscribe(data => {
      this.alliances = data;
      this.alliances.forEach(alliance => {
        this.loadMines(alliance.id); // Cargar minas para cada alianza
        this.loadTechnologiesForAlliances(); // Cargar tecnologías
       // Cargar tecnología para cada alianza
      });
    });
  }
  loadTechnologiesForAlliances() {
    this.alliances.forEach(alliance => {
      this.technologiesService.getAllianceTechnologies(alliance.id).subscribe(techs => {
        alliance.technologies = techs; // Asignar tecnologías a la alianza
      });
    });
  }
  loadAllMines(): void {
    this.allianceMinesService.getAllMines().subscribe(data => {
      this.allMines = data; // Almacena todas las minas
    });
  }
  openAssignTechnologyModal(allianceId: number): void {
    this.selectedAlliance = this.alliances.find(a => a.id === allianceId);
    this.isAssigningTechnology = true;
    this.loadAvailableTechnologies();
  }

  loadAvailableTechnologies() {
    this.technologiesService.getAllTechnologies().subscribe((data) => {
      this.availableTechnologies = data;
    });
  }

  assignTechnologyToAlliance() {
    console.log(this.selectedTechnologyId,this.selectedAlliance)
    if (this.selectedTechnologyId && this.selectedAlliance) {
      const data = { isAdmin: true}; // Datos que se enviarán, incluyendo si es admin
      this.technologiesService.buyTechnology(this.selectedAlliance.id, this.selectedTechnologyId,data).subscribe((response) => {
        // Actualiza la lista de tecnologías de la alianza después de la asignación
       this.loadAlliances()
        this.closeAssignTechnologyModal();
      });
    }
  }

  closeAssignTechnologyModal() {
    this.isAssigningTechnology = false;
    this.selectedTechnologyId = null;
  }

  openAssignMineModal(allianceId: number): void {
    this.selectedAlliance = this.alliances.find(a => a.id === allianceId);
    this.isAssigningMine = true; // Mostrar el modal
    this.selectedMineId = null; // Reiniciar la selección
  }

  closeAssignMineModal(): void {
    this.isAssigningMine = false; // Cerrar el modal
  }

  assignMineToAlliance(): void {
    if (this.selectedAlliance && this.selectedMineId) {
      const data = { isAdmin: true}; // Datos que se enviarán, incluyendo si es admin
      this.allianceMinesService.purchaseMine(this.selectedMineId, this.selectedAlliance.id, data).subscribe(() => {
        this.loadMines(this.selectedAlliance.id); // Recargar minas después de asignar
        this.closeAssignMineModal(); // Cerrar el modal
      });
    }
  }
  
  selectAlliance(alliance: any): void {
    this.selectedAlliance = { ...alliance };
    this.selectedAlliance.aporte=  this.selectedAlliance.aporte *100
    this.isEditing = true;
    this.loadMembers(alliance.id);
  }

  createAlliance(): void {
    // Convertir el porcentaje ingresado a decimal
    const aporteDecimal = this.newAlliance.aporte? this.newAlliance.aporte / 100 : 0;
  
    // Crear el objeto con el valor de aporte convertido
    const allianceToCreate = {
      ...this.newAlliance,
      aporte: aporteDecimal, // Asignar el valor convertido
    };
  
    // Llamada al servicio para crear la alianza
    this.allianceService.createAlliance(allianceToCreate).subscribe(() => {
      this.loadAlliances();
      
      // Reiniciar el formulario
      this.newAlliance = { 
        name: '', 
        description: '', 
        balance_silver_coin: 0, 
        balance_royal_gold: 0, 
        aporte: 0, 
        donation_unlocked: 0, 
        
      };
    });
  }



  
  loadMines(allianceId: number): void {
    this.allianceMinesService.getMinesByAllianceId(allianceId).subscribe(data => {
      // Aquí puedes asignar las minas a la alianza correspondiente
      const alliance = this.alliances.find(a => a.id === allianceId);
      if (alliance) {
        alliance.mines = data; // Asigna las minas a la alianza
      }
    });
  }
  updateAlliance(): void {
    if (this.selectedAlliance) {
      this.selectedAlliance.aporte = this.selectedAlliance.aporte / 100;
      console.log(this.selectedAlliance)
      this.allianceService.updateAlliance(this.selectedAlliance.id, this.selectedAlliance).subscribe(() => {
        this.loadAlliances();
        this.cancelEditing();
      });
    }
  }

  deleteAlliance(id: number): void {
    this.allianceService.deleteAlliance(id).subscribe(() => {
      this.loadAlliances();
    });
  }
  onImageSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result; // Mostrar la imagen como vista previa
        this.selectedAlliance.imagen = reader.result; // Almacenar la imagen en base64 para enviarla al servidor
      };
      reader.readAsDataURL(file);
    }
  }
  cancelEditing(): void {
    this.isEditing = false;
    this.selectedAlliance = null;
    this.members = [];
  }

  loadMembers(allianceId: number): void {
    this.allianceService.getAllianceMembers(allianceId).subscribe(data => {
      this.members = data;
    });
  }


  
  searchUsers(): void {
    const usersWithoutAlliance = this.filterUsersWithoutAlliance();
    this.filteredUsers = usersWithoutAlliance.filter(user =>
      user.username.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }
  
  loadAllMembers(): void {
    this.allianceService.getAlliances().subscribe((alliances: Alliance[]) => {  // Especificar el tipo de alliance
      this.members = []; // Inicializamos la lista de miembros
  
      const memberRequests = alliances.map((alliance: Alliance) => 
        this.allianceService.getAllianceMembers(alliance.id ?? 0).toPromise()
  // Convertir a promesa
      );
  
      Promise.all(memberRequests).then(results => {
        results.forEach(membersOfAlliance => {
          this.members = [...this.members, ...membersOfAlliance]; // Agregar todos los miembros a la lista
        });
  
        // Filtrar usuarios una vez que tenemos todos los miembros
        this.filteredUsers = this.filterUsersWithoutAlliance();
      });
    });
  }
  
  
  filterUsersWithoutAlliance(): any[] {
    return this.users.filter(user =>
      !this.members.some(member => member.user_id === user.id)  // Filtrar los usuarios que no están en ninguna alianza
    );
  }
  
  loadUsers(): void {
    this.userService.getUsers().subscribe(data => {
      this.users = data;
      this.filteredUsers = this.filterUsersWithoutAlliance(); // Filtrar los usuarios sin alianza
    });
  }
  
  
  selectUser(user: any): void {
    this.newMember.user_id = user.id;  // Asignar el ID del usuario al nuevo miembro
    this.selectedUser = user;  // Almacenar el usuario seleccionado
  }

  addMember(): void {
    if (this.selectedAlliance && this.newMember.user_id && this.newMember.role) {
      // Convertir user_id a número y tomar el rol seleccionado
      const member = { 
        user_id: Number(this.newMember.user_id), 
        role: this.newMember.role  // Asignar el rol seleccionado
      };
  
      this.allianceService.addAllianceMember(this.selectedAlliance.id, member).subscribe(() => {
        this.loadMembers(this.selectedAlliance.id);
        this.newMember = { user_id: '', role: 'member' }; // Reiniciar el formulario con rol por defecto
        this.searchTerm = '';
        this.filteredUsers = this.users; // Restablecer la lista de usuarios
      });
    }
  }
  
  
  deleteMember(memberId: number): void {
    if (this.selectedAlliance) {
      
      this.allianceService.deleteAllianceMember(this.selectedAlliance.id, memberId).subscribe(() => {
        this.loadMembers(this.selectedAlliance.id);
      });
    }
  }getUserNameById(userId: number): string {
    const user = this.users.find(u => u.id === userId);
    return user ? user.username : 'Usuario no encontrado';
  }

}
