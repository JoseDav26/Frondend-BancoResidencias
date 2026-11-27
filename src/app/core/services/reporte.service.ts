import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../api/api-config';
import { ApiResponse } from '../api/api.models';
import { crearParams } from '../api/read-only-api.service';
import { AsignacionSugerida, Tendencias } from '../models/inteligencia';
import { Verificacion } from '../models/proyecto';
import { Bandeja, FiltrosReporte, Indicadores, Notificacion } from '../models/reporte';

@Injectable({ providedIn: 'root' })
export class ReporteService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_BASE_URL);

  indicadores(filtros: FiltrosReporte): Observable<Indicadores> {
    return this.http
      .get<ApiResponse<Indicadores>>(`${this.apiUrl}/reporte/indicadores`, { params: crearParams(filtros) })
      .pipe(map((r) => r.data));
  }

  tendencias(): Observable<Tendencias> {
    return this.http.get<ApiResponse<Tendencias>>(`${this.apiUrl}/reporte/tendencias`).pipe(map((r) => r.data));
  }

  asignacionSugerida(periodo?: string): Observable<AsignacionSugerida> {
    return this.http
      .get<ApiResponse<AsignacionSugerida>>(`${this.apiUrl}/asignacion/sugerida`, { params: crearParams({ periodo }) })
      .pipe(map((r) => r.data));
  }

  /** Dirección de descarga del reporte: 'excel' (CSV) o 'pdf'. */
  descargaUrl(formato: 'excel' | 'pdf', filtros: FiltrosReporte): string {
    const consulta = crearParams(filtros).toString();
    return `${this.apiUrl}/reporte/${formato}${consulta ? '?' + consulta : ''}`;
  }

  /** Notificaciones del usuario de la sesión. */
  bandeja(): Observable<Bandeja> {
    return this.http.get<ApiResponse<Bandeja>>(`${this.apiUrl}/notificacion`).pipe(map((r) => r.data));
  }

  marcarLeida(id: number): Observable<Notificacion> {
    return this.http
      .patch<ApiResponse<Notificacion>>(`${this.apiUrl}/notificacion/${id}/leer`, {})
      .pipe(map((r) => r.data));
  }

  /** Pública: no necesita sesión. */
  verificar(token: string): Observable<Verificacion> {
    return this.http
      .get<ApiResponse<Verificacion>>(`${this.apiUrl}/verificar/${encodeURIComponent(token)}`)
      .pipe(map((r) => r.data));
  }
}
