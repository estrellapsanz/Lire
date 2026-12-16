import { EventEmitter, inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';
import { catchError, throwError } from 'rxjs';

import { environment } from '../../environments/environment';
import { CredencialesDto } from '../models/credenciales-dto';
import { JwtEmergencias } from '../models/jwt-emergencias';
import { TokenDto } from '../models/token-dto';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  router: Router = inject(Router);
  private readonly httpClient = inject(HttpClient);

  // En esta aplicacion el login es obligatorio: solo se esta identificado
  // si hay un token guardado y no ha caducado.
  identificado = signal(!this.checkTokenExpiration(sessionStorage.getItem('jwt') ?? ''));
  loading = signal(false);
  error = signal(false);
  mensajeError = '';

  urlPost = environment.apiUrl + '/login';
  eventoPost: EventEmitter<boolean> = new EventEmitter<boolean>();

  login(credencialesDto: CredencialesDto) {
    const cabeceras = new HttpHeaders().set('Content-Type', 'application/json');
    this.error.set(false);
    this.httpClient
      .post<TokenDto>(this.urlPost, credencialesDto, { headers: cabeceras })
      .pipe(catchError((error: HttpErrorResponse) => this.handleError(error, 'POST')))
      .subscribe({
        next: (tokenDto: TokenDto) => {
          sessionStorage.setItem('jwt', tokenDto.token);
          const jwtDecoded = jwtDecode<JwtEmergencias>(tokenDto.token);
          sessionStorage.setItem('name', jwtDecoded.name);
          this.identificado.set(true);
          this.loading.set(false);
          this.eventoPost.emit(true);
        },
        // El mensaje ya se muestra en el formulario (mensajeError).
        error: () => undefined,
      });
  }

  logout() {
    sessionStorage.removeItem('jwt');
    sessionStorage.removeItem('name');
    this.identificado.set(false);
    this.loading.set(false);
    this.error.set(false);
    this.router.navigate(['/login']);
  }

  public handleError(error: HttpErrorResponse, method: string) {
    this.loading.set(false);
    this.error.set(true);
    switch (error.status) {
      case 401:
        this.mensajeError = 'Usuario o contraseña incorrectos';
        break;
      case 403:
        this.mensajeError = 'No tiene permisos para acceder a esa pagina';
        break;
      case 500:
        this.mensajeError = 'Se ha producido un error interno de servidor';
        break;
      case 502:
        this.mensajeError = 'El servicio de autenticación no está disponible';
        break;
      default:
        this.mensajeError = 'Se ha producido un error desconocido';
    }
    return throwError(
      () => new Error('Ha ocurrido un error en el procesamiento de la identificacion.' + error.error),
    );
  }

  /**
   * Control de token ha expirado
   *
   * @param token, jwt
   * @returns true si el token ha expirado (o no existe / no es valido)
   */
  public checkTokenExpiration(token: string): boolean {
    if (!token) {
      return true;
    }

    try {
      // El JWT tiene 3 partes: header.payload.signature
      const payloadBase64 = token.split('.')[1];
      const payload = JSON.parse(atob(payloadBase64));

      // exp viene en segundos (UNIX time)
      return Date.now() >= payload.exp * 1000;
    } catch {
      return true;
    }
  }

  public sesionCaducada(): void {
    sessionStorage.removeItem('jwt');
    sessionStorage.removeItem('name');
    this.identificado.set(false);
    this.mensajeError = 'Su sesión ha caducado';
    this.error.set(true);
  }

  public noTienePermisos(): void {
    sessionStorage.removeItem('jwt');
    sessionStorage.removeItem('name');
    this.identificado.set(false);
    this.mensajeError = 'No tiene permisos para solicitar esa url';
    this.error.set(true);
  }
}
