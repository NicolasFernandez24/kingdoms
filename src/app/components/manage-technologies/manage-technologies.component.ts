import { Component, OnInit } from '@angular/core';
import { TechnologiesService } from '../../services/technologies.service';
import { AllianceService } from '../../services/alliance-service.service';
import { TranslateService } from '@ngx-translate/core';
interface TechnologyLevel {
  level: number;
  benefit: number;
  cost: number;
  price: number; // Si aplica, según tu estructura de datos.
}

@Component({
  selector: 'app-manage-technologies',
  templateUrl: './manage-technologies.component.html',
  styleUrls: ['./manage-technologies.component.css']
})
export class ManageTechnologiesComponent implements OnInit {
  technologies: any[] = [];
  purchasedTechnologies: any[] = [];
  availableTechnologies: any[] = [];
  allianceId: number = 0;
  allianceBalance: number = 0;
  userId: number = 0;
  userAlliance: any = null;
  isLeader: boolean = false;
  selectedTechnology: any = null; // Para la tecnología a mejorar
  upgradeCost: number = 0;
  upgradeBenefit: string = '';
  successMessage: string = ''; // Para el mensaje de éxito
  currentBenefit: string = '';
isCoLeader:boolean=false
  constructor(
    private technologiesService: TechnologiesService,
    private allianceService: AllianceService,
    private translate: TranslateService,
  ) { translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.userId = Number(localStorage.getItem('user_id'));
    if (this.userId) {
      this.loadAllianceDetails();
      this.loadTechnologies();
    }
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  loadAllianceDetails(): void {
    this.allianceService.getAllianceByUserId(this.userId).subscribe(alliance => {
      if (alliance) {
        this.userAlliance = alliance;
        this.allianceId = this.userAlliance.id;
        this.allianceBalance = this.userAlliance.balance_silver_coin;
        this.isLeader = this.userAlliance.role === 'leader';
        this.isCoLeader= this.userAlliance.role ==='co-leader'
      }
    });
  }

  loadTechnologies(): void {
    this.technologiesService.getAllTechnologies().subscribe(
      data => {
        this.technologies = data;
        this.splitTechnologies();
      },
      error => console.error('Error fetching technologies', error)
    );
  }

  splitTechnologies(): void {
    this.technologiesService.getTechnologiesByAlliance(this.allianceId).subscribe(
      purchased => {
        this.purchasedTechnologies = purchased;
        this.availableTechnologies = this.technologies.filter(
          tech => !this.purchasedTechnologies.some(purchasedTech => purchasedTech.id === tech.id),
          console.log(this.purchasedTechnologies)
        );
      },
      error => console.error('Error fetching purchased technologies', error)
    );
  }

  buyTechnology(technologyId: number): void {
    if (this.allianceBalance >= 0) {
      this.technologiesService.buyTechnology(this.allianceId, technologyId).subscribe(
        response => {
          console.log('Technology purchased successfully', response);
          this.loadAllianceDetails();
          this.loadTechnologies();
        },
        error => console.error('Error purchasing technology', error)
      );
    } else {
      console.error('Insufficient balance to buy technology');
    }
  }
  prepareUpgrade(tech: any): void {
    // Obtener una tecnología específica con todos sus niveles
    this.technologiesService.getTechnologyById( tech.id).subscribe( // Asegúrate que el método acepta la tecnología ID
      (technologyData) => {
        console.log('Datos recibidos de la tecnología:', technologyData); // Depuración
  
        // Verifica si la tecnología contiene niveles
        if (!technologyData || !technologyData.levels) {
          console.error('No se encontraron niveles para la tecnología seleccionada.');
          return;
        }
  
        // Buscar el nivel actual y el siguiente nivel
        const currentLevelData = technologyData.levels.find((l: TechnologyLevel) => l.level === tech.level);
        const nextLevelData = technologyData.levels.find((l: TechnologyLevel) => l.level === tech.level + 1);
  
        if (!currentLevelData) {
          console.error('El nivel actual de la tecnología es null o undefined.');
          return;
        }
  
        if (!nextLevelData) {
          console.error('No se puede mejorar más, ya has alcanzado el nivel máximo.');
          this.selectedTechnology = null;
          this.successMessage = 'No se puede mejorar más, ya has alcanzado el nivel máximo.';
          return;
        }
  
        // Asignar los valores obtenidos para el nivel actual y el siguiente nivel
        this.selectedTechnology = tech;
        this.upgradeCost = currentLevelData.cost; // Costo actual
        this.upgradeBenefit = (nextLevelData.benefit * 100).toFixed(0) + '%'; // Beneficio del siguiente nivel
        this.currentBenefit = (currentLevelData.benefit * 100).toFixed(0) + '%'; // Beneficio actual
  
    
      },
      (error) => {
        console.error('Error al obtener la tecnología seleccionada', error);
      }
    );
  }
  
  
  
  
  

  upgradeTechnology(technologyId: number, currentLevel: number): void {
    // Verificar si la alianza tiene suficiente balance para mejorar la tecnología
    if (this.allianceBalance < this.upgradeCost) {
      console.error('Fondos insuficientes para mejorar la tecnología.');
      this.successMessage = 'No tienes suficiente saldo para mejorar esta tecnología.';
      return; // Detener el proceso si no hay suficientes fondos
    }
  
    // Continuar con la mejora si hay suficientes fondos
    this.technologiesService.upgradeTechnology(this.allianceId, technologyId, currentLevel).subscribe(
      response => {
        console.log('Technology upgraded successfully', response);
        // Asignar el mensaje de éxito y el beneficio
        const benefit = (this.upgradeBenefit) ? this.upgradeBenefit : 'Desconocido';
        this.successMessage = `¡Tecnología mejorada exitosamente! Beneficio: ${benefit}`;
        this.selectedTechnology = null; // Cerrar el modal
        this.loadTechnologies(); // Refrescar la lista después de la mejora
  
        // Restar el costo de mejora del balance de la alianza
        this.allianceBalance -= this.upgradeCost;
      },
      error => {
        console.error('Error upgrading technology', error);
      }
    );
  }
  
}
