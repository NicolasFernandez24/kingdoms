import { Component } from '@angular/core';
import { AdminService } from '../../services/admin-service.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-login',
  templateUrl: './admin-login.component.html',
  styleUrls: ['./admin-login.component.css']
})
export class AdminLoginComponent {
  email: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(private adminService: AdminService, private router: Router) { }

  login() {
    this.adminService.adminLogin(this.email, this.password).subscribe(
      response => {
        if (response.message === 'Login successful') {
          this.adminService.setAuthStatus(true);
          this.router.navigate(['/admin/dashboard']); // Redirige al panel de administración
        } else {
          this.errorMessage = response.message;
        }
      },
      error => {
        this.errorMessage = 'An error occurred';
      }
    );
  }
}