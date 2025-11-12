import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserServiceService } from '../../services/user-service.service';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'app-user-login',
  templateUrl: './user-login.component.html',
  styleUrls: ['./user-login.component.css']
})
export class UserLoginComponent {
  login: string = ''; // Puede ser username o email
  password: string = '';
  showRecovery: boolean = false; // Para mostrar/ocultar la sección de recuperación de contraseña
  recoveryEmail: string = ''; // Email para recuperación
  recoveryMessage: string = ''; // Mensaje de estado de recuperación
  recoveryMessageType: 'success' | 'error' | '' = ''; // Tipo de mensaje de recuperación

  constructor(private userService: UserServiceService,     private translate: TranslateService,private router: Router) {  translate.setDefaultLang('en');}

  onLogin() {
    const credentials = {
      usernameOrEmail: this.login,
      password: this.password
    };
    
    this.userService.loginUser(credentials).subscribe(
      response => {
        if (response.status === 'success') {
          localStorage.setItem('user_id', response.user_id);
          localStorage.setItem('token', response.token);
          this.router.navigate(['/home']);
        } else {
          alert('Invalid credentials');
        }
      },
      error => {
        console.error('Login failed:', error);
        alert('An error occurred while trying to log in.');
      }
    );
  }
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  // Método para alternar la vista de recuperación de contraseña
  toggleRecovery() {
    this.showRecovery = !this.showRecovery;
    // Reinicia el mensaje al alternar la vista
    this.recoveryMessage = '';
    this.recoveryMessageType = '';
  }

  // Método para manejar la recuperación de contraseña
  onPasswordRecovery() {
    if (!this.recoveryEmail) {
      this.recoveryMessage = 'Please enter a valid email.';
      this.recoveryMessageType = 'error';
      return;
    }

    this.userService.recoverPassword({ email: this.recoveryEmail }).subscribe(
      response => {
        this.recoveryMessage = 'Please check your email for password recovery instructions.';
        this.recoveryMessageType = 'success';
      },
      error => {
        console.error('Password recovery failed:', error);
        if (error.status === 404) {
          this.recoveryMessage = 'The email provided is not registered in our system.';
        } else {
          this.recoveryMessage = 'An error occurred while trying to recover your password.';
        }
        this.recoveryMessageType = 'error';
      }
    );
  }
}
