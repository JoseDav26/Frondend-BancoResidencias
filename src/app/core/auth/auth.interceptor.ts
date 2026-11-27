import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../api/api-error';
import { AuthService } from './auth.service';

/** Agrega el token a cada solicitud y, si la sesión venció (401), regresa al inicio de sesión. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();
  const encabezados: Record<string, string> = { Accept: 'application/json' };
  if (token) {
    encabezados['Authorization'] = `Bearer ${token}`;
  }

  return next(req.clone({ setHeaders: encabezados })).pipe(
    catchError((error: unknown) => {
      const estado = error instanceof HttpErrorResponse || error instanceof ApiError ? error.status : 0;
      if (estado === 401 && token) {
        auth.olvidarSesion();
        router.navigate(['/login'], { queryParams: { expirada: 1 } });
      }
      return throwError(() => error);
    }),
  );
};
