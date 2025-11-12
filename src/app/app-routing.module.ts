import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UserLoginComponent } from './components/user-login/user-login.component';
import { HomeComponent } from './components/home/home.component';
import { AdminLoginComponent} from './components/admin-login/admin-login.component';
import { AdminDashboardComponent } from './components/admin-dashboard/admin-dashboard.component';
import { AdminGuard } from './services/admin.guard';
import { UserRegisterComponent } from './components/user-register/user-register.component';
import { SellResourcesComponent } from './components/sell-resources/sell-resources.component';
import { AllianzaComponent } from './components/allianza/allianza.component';
import { CrearAllianzaComponent } from './components/crear-allianza/crear-allianza.component';
import { ManageMinesComponent } from './components/manage-mines/manage-mines.component';
import { ManageTechnologiesComponent } from './components/manage-technologies/manage-technologies.component';
import { ManageJoinRequestsComponent } from './components/manage-join-requests/manage-join-requests.component';
import { EditUserComponent } from './components/edit-user/edit-user.component';
import { TokenRedirectComponent } from './components/token-redirect/token-redirect.component';
import { AuthGuard } from './services/auth.guard'; 
import { ResetPasswordComponent } from './components/reset-password/reset-password.component';
import { CuartelComponent } from './components/cuartel/cuartel.component';
import { ComprarSoldadosComponent } from './components/comprar-soldados/comprar-soldados.component';
import { CuartelAlianzaComponent } from './components/cuartel-alianza/cuartel-alianza.component';
import { ComprarSoldadosAlianzaComponent } from './components/comprar-soldados-alianza/comprar-soldados-alianza.component';
import { TournamentComponent } from './components/tournament/tournament.component';
import { TournamentBattleComponent } from './components/tournament-battle/tournament-battle.component';
import { RankingComponent } from './components/ranking/ranking.component';
import { RankingsComponent } from './components/rankings/rankings.component';
import { RankingGoldNuggetsComponent } from './components/ranking-nuggets/ranking-nuggets.component';
import { RankingSaphiroComponent } from './components/ranking-saphiro/ranking-saphiro.component';
import { RankingEsmeraldComponent } from './components/ranking-esmerald/ranking-esmerald.component';
import { RankingRubyComponent } from './components/ranking-ruby/ranking-ruby.component';
import { ReferidoComponent } from './components/referido/referido.component';

const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'home', component: HomeComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'sell-resources', component: SellResourcesComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'user-edit', component: EditUserComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'crear-allianza', component: CrearAllianzaComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'cuartel-alianza', component: CuartelAlianzaComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'login', component: UserLoginComponent }, // Ruta protegida
  { path: 'tournament-battle/:id', component: TournamentBattleComponent, canActivate: [AuthGuard] },

  { path: 'alliances', component: AllianzaComponent, canActivate: [AuthGuard] }, // Ruta protegida
  {path: 'ranking', component:RankingsComponent, canActivate: [AuthGuard] }, // Ruta protegida
  {path: 'gold-nugget-ranking', component:RankingGoldNuggetsComponent, canActivate: [AuthGuard] }, // Ruta protegida
  {path: 'sapphire-ranking', component:RankingSaphiroComponent, canActivate: [AuthGuard] }, // Ruta protegida
  {path: 'property-ranking', component:RankingComponent, canActivate: [AuthGuard] }, // Ruta protegida
  {path: 'referido', component:ReferidoComponent, canActivate: [AuthGuard] }, // Ruta protegida
  {path: 'emerald-ranking', component: RankingEsmeraldComponent, canActivate: [AuthGuard] }, // Ruta protegida
  {path: 'ruby-ranking', component:RankingRubyComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'token/:token', component: TokenRedirectComponent, canActivate: [AuthGuard] }, // Ruta protegida por AuthGuard
  { path: 'manage-request/:id', component: ManageJoinRequestsComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'cuartel', component:CuartelComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'comprar-soldados', component:ComprarSoldadosComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'comprar_soldados-alianza', component:ComprarSoldadosAlianzaComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'tournament', component:TournamentComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'register', component:UserRegisterComponent }, // Ruta protegida
  { path: 'manage-mines', component: ManageMinesComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'manage-techonologies', component: ManageTechnologiesComponent, canActivate: [AuthGuard] }, // Ruta protegida
  { path: 'admin', component: AdminLoginComponent },
  { path: 'admin/dashboard', component: AdminDashboardComponent, canActivate: [AdminGuard] },
  { path: 'reset-password', component: ResetPasswordComponent }, // Ruta añadida
  // Otras rutas
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
