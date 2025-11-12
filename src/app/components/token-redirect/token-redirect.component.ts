import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TokenService } from '../../services/token.service'; // Asegúrate de que la ruta del servicio es correcta

@Component({
  selector: 'app-token-redirect',
  template: '<p>Redirigiendo...</p>',
})
export class TokenRedirectComponent implements OnInit {

  constructor(
    private route: ActivatedRoute,
    private tokenService: TokenService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const token = this.route.snapshot.paramMap.get('token');
    const realRoute = this.tokenService.getRouteByToken(token || '');

    if (realRoute) {
      this.router.navigate([realRoute]); // Redirigir a la ruta real
    } else {
      // Manejar el caso donde el token es inválido
      alert('Token inválido');
      this.router.navigate(['/home']); // Redirigir a home si el token no es válido
    }
  }
}
