import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { LoginService } from '../services/login-service';

/**
 * El login es obligatorio: exige un token guardado y no caducado.
 * Si no lo hay, redirige a /login.
 */
export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  const loginService = inject(LoginService);
  const token = sessionStorage.getItem('jwt') ?? '';

  if (!loginService.checkTokenExpiration(token)) {
    return true;
  }

  // Solo se avisa de "sesion caducada" si habia un token guardado.
  if (token) {
    loginService.sesionCaducada();
  } else {
    loginService.identificado.set(false);
  }
  return router.createUrlTree(['/login']);
};
