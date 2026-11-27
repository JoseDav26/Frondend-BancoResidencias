import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

/** Dirección de la API: local en desarrollo y pública en producción. */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => environment.apiUrl,
});
