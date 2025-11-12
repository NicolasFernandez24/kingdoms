import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UserServiceService } from '../../services/user-service.service';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent implements OnInit {
  newPassword: string = '';
  confirmPassword: string = '';
  token: string | null = null;
  
  // Propiedades para manejar la visibilidad de la contraseña
  newPasswordVisible: boolean = false; // Para la nueva contraseña
  confirmPasswordVisible: boolean = false; // Para confirmar la contraseña

  constructor(
    private userService: UserServiceService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParamMap.get('token');
  }

  // Función para alternar la visibilidad de la nueva contraseña
  toggleNewPasswordVisibility() {
    this.newPasswordVisible = !this.newPasswordVisible;
  }

  // Función para alternar la visibilidad de la contraseña de confirmación
  toggleConfirmPasswordVisibility() {
    this.confirmPasswordVisible = !this.confirmPasswordVisible;
  }

  onResetPassword() {
    if (this.token) {
      if (this.newPassword === this.confirmPassword) {
        const data = {
          token: this.token,
          password: this.newPassword
        };

        this.userService.resetPassword(data).subscribe(
          response => {
            alert(response.message);
            this.router.navigate(['/login']);
          },
          error => {
            console.error('Error al restablecer la contraseña:', error);
            alert('Hubo un error al restablecer la contraseña.');
          }
        );
      } else {
        alert('Las contraseñas no coinciden.');
      }
    } else {
      alert('Token no válido o ha expirado.');
    }
  }
}
