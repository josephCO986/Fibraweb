import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, CanActivateFn, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take } from 'rxjs/operators';

/**
 * Guard para proteger rutas que requieren autenticación
 */
export const authGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // En SSR, denegar acceso y redirigir a login
  if (!isPlatformBrowser(platformId)) {
    return false;
  }

  return authService.authState$.pipe(
    take(1),
    map(authState => {
      if (authState.isAuthenticated) {
        return true;
      }

      // Guardar la URL a la que intentaba acceder
      router.navigate(['/login'], {
        queryParams: { returnUrl: state.url }
      });
      return false;
    })
  );
};

/**
 * Guard para redireccionar usuarios autenticados
 * Útil para páginas de login/register
 */
export const noAuthGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  // En SSR, permitir acceso a login
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  return authService.authState$.pipe(
    take(1),
    map(authState => {
      if (!authState.isAuthenticated) {
        return true;
      }

      // Si ya está autenticado, redirigir al dashboard
      router.navigate(['/dashboard']);
      return false;
    })
  );
};

/**
 * Guard para verificar roles específicos
 */
export const roleGuard = (allowedRoles: string[]): CanActivateFn => {
  return (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
    const authService = inject(AuthService);
    const router = inject(Router);

    const currentUser = authService.getCurrentUser();

    if (currentUser && currentUser.role && allowedRoles.includes(currentUser.role)) {
      return true;
    }

    // No tiene el rol necesario
    router.navigate(['/unauthorized']);
    return false;
  };
};
