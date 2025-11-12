import { Component, OnInit } from '@angular/core';
import { GameSettingsService } from '../../services/game-settings.service';

@Component({
  selector: 'app-game-settings',
  templateUrl: './game-settings-admin.component.html',
  styleUrls: ['./game-settings-admin.component.css']
})
export class GameSettingsComponent implements OnInit {
  settings: any[] = [];
  selectedSetting: any = null;
  newSetting = { setting_name: '', setting_value: '' };
  isEditing = false;
  searchQuery: string = '';
  selectedZone: string = '';
  selectedLevel: string = '';
  filteredSettings: any[] = [];
  otherSettings: any[] = []; // Para configuraciones que no tienen zona ni nivel

  constructor(private gameSettingsService: GameSettingsService) {}

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    this.gameSettingsService.getAllSettings().subscribe(data => {
      this.settings = data;
      this.filteredSettings = this.settings;
      this.filterSettings(); // Filtrar inicial para establecer otras configuraciones
    });
  }

  filterSettings(): void {
    this.filteredSettings = this.settings.filter(setting => {
      const matchesZone = this.selectedZone ? setting.setting_name.toLowerCase().includes(this.selectedZone.toLowerCase()) : true;
      const matchesLevel = this.selectedLevel ? setting.setting_name.toLowerCase().includes(this.selectedLevel.toLowerCase()) : true;
      const matchesSearch = setting.setting_name.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchesZone && matchesLevel && matchesSearch;
    });

    // Filtrar configuraciones que no tienen zona ni nivel
    this.otherSettings = this.settings.filter(setting => 
      !setting.setting_name.toLowerCase().includes('vikingos') &&
      !setting.setting_name.toLowerCase().includes('rockie valley') &&
      !setting.setting_name.toLowerCase().includes('toxic') &&
      !setting.setting_name.toLowerCase().includes('inferno') &&
      !setting.setting_name.toLowerCase().includes('ocean') &&
      !setting.setting_name.toLowerCase().includes('cyberpunk') &&
      !setting.setting_name.toLowerCase().includes('zombies') &&
      !setting.setting_name.toLowerCase().includes('egipcios') &&
      !setting.setting_name.toLowerCase().includes('nivel') // No incluir configuraciones que tengan 'nivel'
    );
  }

  selectSetting(setting: any): void {
    this.selectedSetting = { ...setting };
    this.isEditing = true;
  }

  createSetting(): void {
    this.gameSettingsService.addSetting(this.newSetting).subscribe(() => {
      this.loadSettings();
      this.newSetting = { setting_name: '', setting_value: '' };
    });
  }

  updateSetting(): void {
    if (this.selectedSetting && this.selectedSetting.id) {
      this.gameSettingsService.updateSetting(this.selectedSetting.id, {
        setting_name: this.selectedSetting.setting_name,
        setting_value: this.selectedSetting.setting_value
      }).subscribe(() => {
        this.loadSettings();
        this.selectedSetting = null;
        this.isEditing = false;
      });
    }
  }

  deleteSetting(settingId: number): void {
    this.gameSettingsService.deleteSetting(settingId).subscribe(() => {
      this.loadSettings();
    });
  }
}
