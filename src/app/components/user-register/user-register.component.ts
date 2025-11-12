import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserServiceService } from '../../services/user-service.service';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
@Component({
  selector: 'app-user-register',
  templateUrl: './user-register.component.html',
  styleUrls: ['./user-register.component.css']
})
export class UserRegisterComponent {
  username: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  walletMetamaskBsc: string = '';
  showSuccessModal: boolean = false;
  showPassword: boolean = false;
  errorMessage: string = '';

  constructor(private userService: UserServiceService,  private translate: TranslateService, private router: Router, private route: ActivatedRoute) {  translate.setDefaultLang('en');}
  switchLanguage(lang: string) {
    this.translate.use(lang); // Cambia el idioma
  }
  // Verificación del formato de email
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  onRegister() {
    this.errorMessage = ''; // Reiniciar el mensaje de error al iniciar el registro

    // Verificar si las contraseñas coinciden
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Las contraseñas no coinciden';
      return;
    }

    // Verificar el formato del email
    if (!this.isValidEmail(this.email)) {
      this.errorMessage = 'El formato del email es inválido';
      return;
    }

    // Verificar la longitud de la contraseña
    if (this.password.length < 8) {
      this.errorMessage = 'La contraseña debe tener al menos 8 caracteres';
      return;
    }
    const referrerIdParam = this.route.snapshot.queryParamMap.get('ref');
    const referrerId = referrerIdParam ? Number(referrerIdParam) : null;
    const newUser = { 
      username: this.username, 
      email: this.email, 
      password: this.password, 
      wallet_metamask_bsc: this.walletMetamaskBsc ,
      referrerId:0
    };
  
    if (referrerId !== null && !isNaN(referrerId)) {
      newUser.referrerId = referrerId;
  }

  console.log(newUser)
    // Llamar al servicio para crear el usuario
    this.userService.createUser(newUser).subscribe(response => {
      if (response.id) {
        this.showSuccessModal = true;
        setTimeout(() => this.router.navigate(['/login']), 2000);
      } else {
        this.errorMessage = 'El registro falló';
      }
    }, error => {
      console.error('Registration error:', error);
      // Aquí podrías manejar errores específicos del servidor si se envían mensajes de error específicos
      this.errorMessage = 'Ocurrió un error durante el registro.';
    });
  }
}
