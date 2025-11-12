import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AdminService } from './admin-service.service';


@Injectable({
  providedIn: 'root'
})
export class AdminGuard implements CanActivate {

  constructor(private adminService: AdminService, private router: Router) {}

  canActivate(): boolean {
    // Aquí deberías verificar si el usuario está autenticado y es un admin
    const isAdmin = this.adminService.isAdmin(); // Implementa este método en el AdminService
    if (isAdmin) {
      return true;
    } else {
      this.router.navigate(['/admin']); // Redirige al login si no está autenticado
      return false;
    }
  }
}