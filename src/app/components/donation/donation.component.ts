import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { LandsService } from '../../services/lands-service.service';
import { UserServiceService } from '../../services/user-service.service';
import { AllianceService } from '../../services/alliance-service.service';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'app-donation',
  templateUrl: './donation.component.html',
  styleUrls: ['./donation.component.css']
})
export class DonationComponent implements OnInit {
  @Input() userId: number = 0;
  @Input() allianceId: number = 0;
  @Output() donationComplete = new EventEmitter<void>();
  @Output() donationCancel = new EventEmitter<void>();

  donationAmount: number = 0;
  user: any = {};
  errorMessage: string = '';
  isModalVisible: boolean = true;
  canUserDonate: boolean = false;
  isLoading: boolean = false;
  currencyType: string = 'silver'; // Tipo de moneda seleccionada

  constructor(
    private userService: UserServiceService,
    private landsService: LandsService,
    private allianceService: AllianceService,
    private translate: TranslateService,
  ) {  translate.setDefaultLang('en');}

  ngOnInit(): void {
    this.loadUser();
  }

  loadUser() {
    this.userService.getUserById(this.userId).subscribe(user => {
      this.user = user;
      this.checkIfUserCanDonate();
    });
  }

  checkIfUserCanDonate() {
    this.landsService.getUserLandsByUserId(this.userId).subscribe(userLands => {
      const hasRoyalGoldPurchase = userLands.some(land => land.balance_royal_gold_after < land.balance_royal_gold_before);
      if (!hasRoyalGoldPurchase) {
        this.errorMessage = 'Para donar, debes haber comprado una Land usando Royal Gold.';
        this.canUserDonate = false;
      } else {
        this.canUserDonate = true;
      }
    });
  }

  canDonate(): boolean {
    const balance = this.currencyType === 'silver' ? this.user.balance_silver : this.user.balance_royal_gold;
    return this.canUserDonate && this.donationAmount > 0 && this.donationAmount <= balance;
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  donate() {
    if (this.canDonate()) {
      this.isLoading = true;
      this.allianceService.donateToAlliance(this.allianceId, this.userId, this.donationAmount, this.currencyType).subscribe(
        () => {
          if (this.currencyType === 'silver') {
            this.user.balance_silver -= this.donationAmount;
          } else {
            this.user.balance_royal_gold -= this.donationAmount;
          }
          this.donationComplete.emit();
          this.hideModal();
          this.isLoading = false;
        },
        error => {
          this.errorMessage = 'Hubo un error al realizar la donación. Intenta nuevamente.';
          this.isLoading = false;
        }
      );
    } else {
      this.errorMessage = 'Por favor, ingresa una cantidad válida para donar.';
    }
  }

  showModal() {
    this.isModalVisible = true;
  }

  hideModal() {
    this.isModalVisible = false;
    this.donationComplete.emit();
  }

  cancel() {
    this.isModalVisible = false;
    this.donationCancel.emit();
  }

  validateDonationAmount() {
    if (this.donationAmount < 0) {
      this.donationAmount = 0;
    }
  }
}
