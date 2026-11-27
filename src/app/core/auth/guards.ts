import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Rol } from '../models/usuario';
import { AuthService } from './auth.service';

/** Exige sesión y, si es un alumno nuevo, que haya completado su perfil. */
export const autenticado: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.autenticado()) return router.createUrlTree(['/login']);
  return auth.usuario()!.perfil_completo ? true : router.createUrlTree(['/completar-perfil']);
};

/** Pantallas de inicio de sesión: si ya hay sesión, al panel del rol. */
export const soloInvitados: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.autenticado() ? inject(Router).createUrlTree([auth.inicio()]) : true;
};

/** Solo el alumno que todavía no completa su perfil. */
export const perfilPendiente: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.autenticado()) return router.createUrlTree(['/login']);
  return auth.usuario()!.perfil_completo ? router.createUrlTree([auth.inicio()]) : true;
};

/** Exige uno de los roles (el administrador pasa siempre). */
export function conRol(...roles: Rol[]): CanActivateFn {
  return (ruta, estado) => {
    const resultado = autenticado(ruta, estado);
    if (resultado !== true) return resultado;
    const auth = inject(AuthService);
    return auth.tieneRol(...roles) ? true : inject(Router).createUrlTree([auth.inicio()]);
  };
}
