import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../api/api-config';
import { ApiResponse, Page } from '../api/api.models';
import { Filtros, crearParams } from '../api/read-only-api.service';

/** Recursos de personas: docentes, empresas (organismo), alumnos y personal (usuario). */
export type TipoRegistro = 'docente' | 'organismo' | 'estudiante' | 'usuario';

export type Registro = Record<string, unknown> & { id: number };

@Injectable({ providedIn: 'root' })
export class RegistroService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_BASE_URL);

  list(tipo: TipoRegistro, page = 1, filtros: Filtros = {}): Observable<Page<Registro>> {
    const params = crearParams({ ...filtros, page });
    return this.http.get<ApiResponse<Page<Registro>>>(`${this.apiUrl}/${tipo}`, { params }).pipe(map((r) => r.data));
  }

  get(tipo: TipoRegistro, id: number): Observable<Registro> {
    return this.http.get<ApiResponse<Registro>>(`${this.apiUrl}/${tipo}/${id}`).pipe(map((r) => r.data));
  }

  create(tipo: TipoRegistro, payload: Record<string, unknown>): Observable<Registro> {
    return this.http.post<ApiResponse<Registro>>(`${this.apiUrl}/${tipo}`, payload).pipe(map((r) => r.data));
  }

  update(tipo: TipoRegistro, id: number, payload: Record<string, unknown>): Observable<Registro> {
    return this.http.patch<ApiResponse<Registro>>(`${this.apiUrl}/${tipo}/${id}`, payload).pipe(map((r) => r.data));
  }

  remove(tipo: TipoRegistro, id: number): Observable<string> {
    return this.http.delete<ApiResponse<unknown>>(`${this.apiUrl}/${tipo}/${id}`).pipe(map((r) => r.message));
  }
}
