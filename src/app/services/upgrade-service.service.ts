import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class UpgradeService {
  private upgradeInProgress: boolean = false;

  constructor() {
    const storedState = localStorage.getItem('upgradeInProgress');
    this.upgradeInProgress = storedState === 'true';
  }
  
  startUpgrade() {
    this.upgradeInProgress = true;
    localStorage.setItem('upgradeInProgress', 'true');
  }
  
  completeUpgrade() {
    this.upgradeInProgress = false;
    localStorage.removeItem('upgradeInProgress');
  }

  /**
   * Verificar si hay una mejora en progreso.
   */
  isUpgradeInProgress(): boolean {
    return this.upgradeInProgress;
  }
}
