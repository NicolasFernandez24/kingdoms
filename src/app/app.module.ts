import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HomeComponent } from './components/home/home.component';

import { AdminLoginComponent } from './components/admin-login/admin-login.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { HistorialJugadoresComponent } from './components/historial-jugadores/historial-jugadores.component';
import { TransactionHistorialComponent } from './components/historial-transaction/historial-transaction.component';
import { HistorialVentasComponent } from './components/historial-ventas/historial-ventas.component';
import { HistorialRepairComponent } from './components/historial-repair/historial-repair.component';
import { PlayersAdminComponent } from './components/players-admin/players-admin.component';
import { ConfirmDialogComponent } from './components/confirm-dialog/confirm-dialog.component';
import { UserEditDialogComponent } from './components/user-edit-dialog/user-edit-dialog.component';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { LandsAdminComponent } from './components/lands-admin/lands-admin.component';
import { LandEditDialogComponent } from './components/lands-edit-dialog/lands-edit-dialog.component';
import { ResourcesAdminComponent } from './components/resources-admin/resources-admin.component';
import { ResourceEditDialogComponent } from './components/resources-edit-dialog/resources-edit-dialog.component';
import { TranslateModule } from '@ngx-translate/core';
import { TranslateLoader } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';

import { TranslateHttpLoader } from '@ngx-translate/http-loader';

import { GameSettingsComponent } from './components/game-settings-admin/game-settings-admin.component';
import { AlliancesAdminComponent } from './components/alliance/alliance.component';
import { AddResourceDialogComponent } from './components/add-resource-dialog/add-resource-dialog.component';
import { AddLandDialogComponent } from './components/add-land-dialog/add-land-dialog.component';
import { ConfirmDeleteDialogComponent } from './components/confirm-delete-dialog/confirm-delete-dialog.component';
import { FilterUsersPipe } from './filter.pipe';
import { UserLoginComponent } from './components/user-login/user-login.component';
import { UserRegisterComponent } from './components/user-register/user-register.component';
import { SuccessModalComponent } from './components/success-modal/success-modal.component';
import { ViewLandComponent } from './components/land-view/land-view.component';
import { LandDetailModalComponent } from './components/land-detail-modal/land-detail-modal.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { LandResourceAdminComponent } from './components/land-resource-admin/land-resource-admin.component';
import { LandResourceEditDialogComponent } from './components/land-resource-edit-dialog/land-resource-edit-dialog.component';
import { PurchaseHistoryComponent } from './components/purchase-history/purchase-history.component';
import { SellResourcesComponent } from './components/sell-resources/sell-resources.component';
import { VerEstructurasComponent } from './components/ver-estructuras/ver-estructuras.component';
import { CrearEstructuraComponent } from './components/crear-estructura/crear-estructura.component';
import { ReactiveFormsModule } from '@angular/forms';
import { VerNivelesComponent } from './components/ver-niveles/ver-niveles.component';
import { EditarEstructuraComponent } from './components/editar-estructura/editar-estructura.component';
import { EditarNivelComponent } from './components/editar-nivel/editar-nivel.component';
import { AgregarMejoraComponent } from './components/agregar-mejora/agregar-mejora.component';
import { AllianzaComponent } from './components/allianza/allianza.component';
import { MinasAlianzasAdminComponent } from './components/minas-alianzas-admin/minas-alianzas-admin.component';
import { VerTecnologiasComponent } from './components/ver-tecnologias/ver-tecnologias.component';
import { AgregarTecnologiaComponent } from './components/agregar-tecnologia/agregar-tecnologia.component';
import { VerNivelesTecnologiaComponent } from './components/ver-niveles-tecnologia/ver-niveles-tecnologia.component';

import { EditarTecnologiaComponent } from './components/editar-tecnologia/editar-tecnologia.component';
import { AgregarNivelComponent } from './components/agregar-nivel/agregar-nivel.component';
import { CrearAllianzaComponent } from './components/crear-allianza/crear-allianza.component';
import { ManageMinesComponent } from './components/manage-mines/manage-mines.component';
import { ManageTechnologiesComponent } from './components/manage-technologies/manage-technologies.component';
import { ManageJoinRequestsComponent } from './components/manage-join-requests/manage-join-requests.component';
import { DonationComponent } from './components/donation/donation.component';
import { EditUserComponent } from './components/edit-user/edit-user.component';
import { RetirosAdminComponent } from './components/retiros-admin/retiros-admin.component';
import { TokenRedirectComponent } from './components/token-redirect/token-redirect.component';
import { MovimientoMinasComponent } from './components/movimiento-minas/movimiento-minas.component';
import { MovimientoTecnologiasComponent } from './components/movimiento-tecnologias/movimiento-tecnologias.component';
import { MovimientoAporteComponent } from './components/movimiento-aporte/movimiento-aporte.component';
import { SpinnerComponent } from './components/spinner/spinner.component';
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { StructureUpgradeHistoryComponent } from './components/structure-upgrade-history/structure-upgrade-history.component';
import { SoldadosComponent } from './components/soldados/soldados.component';
import { CuartelComponent } from './components/cuartel/cuartel.component';
import { ComprarSoldadosComponent } from './components/comprar-soldados/comprar-soldados.component';
import { TecnologiaCombateAdminComponent } from './components/tecnologia-combate-admin/tecnologia-combate-admin.component';
import { MejoraTecnologiaComponent } from './components/mejora-tecnologia/mejora-tecnologia.component';
import { CuartelAlianzaComponent } from './components/cuartel-alianza/cuartel-alianza.component';
import { ComprarSoldadosAlianzaComponent } from './components/comprar-soldados-alianza/comprar-soldados-alianza.component';
import {  TournamentAdminComponent } from './components/tournament-admin/tournament-admin.component';
import { EditTournamentComponent } from './components/edit-tournament/edit-tournament.component';
import { TournamentComponent } from './components/tournament/tournament.component';
import { TournamentBattleComponent } from './components/tournament-battle/tournament-battle.component';
import { RankingComponent } from './components/ranking/ranking.component';
import { ResourceHistorialComponent } from './components/resource-historial/resource-historial.component';
import { RankingsComponent } from './components/rankings/rankings.component';
import { RankingGoldNuggetsComponent } from './components/ranking-nuggets/ranking-nuggets.component';
import { RankingSaphiroComponent } from './components/ranking-saphiro/ranking-saphiro.component';
import { RankingEsmeraldComponent } from './components/ranking-esmerald/ranking-esmerald.component';
import { RankingRubyComponent } from './components/ranking-ruby/ranking-ruby.component';
import { ReferidoComponent } from './components/referido/referido.component';
import { RecompensasComponent } from './components/recompensas/recompensas.component';
import { HistorialReferidoAdminComponent } from './components/historial-referido-admin/historial-referido-admin.component';
import { RecompensasAdminComponent } from './components/recompensas-admin/recompensas-admin.component';
export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}
@NgModule({
  declarations: [
    AppComponent,
    HomeComponent,
 
    AdminLoginComponent,
    AdminDashboardComponent,
    HistorialJugadoresComponent,
    TransactionHistorialComponent,
    HistorialVentasComponent,
    HistorialRepairComponent,
   PlayersAdminComponent,
    ConfirmDialogComponent,
    UserEditDialogComponent,
    LandsAdminComponent,
    LandEditDialogComponent,
    ResourcesAdminComponent,
    ResourceEditDialogComponent,
    EditarTecnologiaComponent,
    GameSettingsComponent,
    AlliancesAdminComponent,
    AddResourceDialogComponent,
    AddLandDialogComponent,
    ConfirmDeleteDialogComponent,
    FilterUsersPipe,
    UserLoginComponent,
    UserRegisterComponent,
    SuccessModalComponent,
    ViewLandComponent,
    LandDetailModalComponent,
    LandResourceAdminComponent,
    LandResourceEditDialogComponent,
    PurchaseHistoryComponent,
    SellResourcesComponent,
    VerEstructurasComponent,
    CrearEstructuraComponent,
    VerNivelesComponent,
    EditarEstructuraComponent,
    EditarNivelComponent,
    AgregarMejoraComponent,
    AllianzaComponent,
    MinasAlianzasAdminComponent,
    VerTecnologiasComponent,
    AgregarTecnologiaComponent,
    VerNivelesTecnologiaComponent,
    AgregarNivelComponent,
    CrearAllianzaComponent,
    ManageMinesComponent,
    ManageTechnologiesComponent,
    ManageJoinRequestsComponent,
    DonationComponent,
    EditUserComponent,
    RetirosAdminComponent,
    TokenRedirectComponent,
    MovimientoMinasComponent,
    MovimientoTecnologiasComponent,
    MovimientoAporteComponent,
    SpinnerComponent,
    ResetPasswordComponent,
    StructureUpgradeHistoryComponent,
    SoldadosComponent,
    CuartelComponent,
    ComprarSoldadosComponent,
    TecnologiaCombateAdminComponent,
    MejoraTecnologiaComponent,
    CuartelAlianzaComponent,
    ComprarSoldadosAlianzaComponent,
 
    TournamentAdminComponent,
       EditTournamentComponent,
       TournamentComponent,
       TournamentBattleComponent,
       RankingComponent,
       ResourceHistorialComponent,
       RankingsComponent,
       RankingGoldNuggetsComponent,
       RankingSaphiroComponent,
       RankingEsmeraldComponent,
       RankingRubyComponent,
       ReferidoComponent,
       RecompensasComponent,
       HistorialReferidoAdminComponent,
       RecompensasAdminComponent,
    

  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    HttpClientModule, // <-- Añade HttpClientModule aquí
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    BrowserAnimationsModule,
    MatSnackBarModule,
    ReactiveFormsModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: HttpLoaderFactory,
        deps: [HttpClient]
      }
    })
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
