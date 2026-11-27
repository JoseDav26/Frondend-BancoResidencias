import { HttpClient, HttpParams } from '@angular/common/http';
import { inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from './api-config';
import { ApiResponse, Page } from './api.models';

/** Filtros de un listado: nombre del parámetro y su valor. */
export type Filtros = Record<string, string | number | boolean | null | undefined>;

/** Convierte filtros en parámetros de consulta, sin los vacíos. `true` se envía como 1. */
export function crearParams(filtros: Filtros): HttpParams {
  let params = new HttpParams();
  for (const [clave, valor] of Object.entries(filtros)) {
    if (valor === null || valor === undefined || valor === '' || valor === false) {
      continue;
    }
    params = params.set(clave, valor === true ? 1 : valor);
  }
  return params;
}

export abstract class ReadOnlyApiService<T> {
  protected readonly http = inject(HttpClient);
  protected readonly apiUrl = inject(API_BASE_URL);
  protected abstract readonly resource: string;

  protected get url(): string {
    return `${this.apiUrl}/${this.resource}`;
  }

  list(page = 1, filtros: Filtros = {}): Observable<Page<T>> {
    const params = crearParams({ ...filtros, page });
    return this.http.get<ApiResponse<Page<T>>>(this.url, { params }).pipe(map((r) => r.data));
  }

  get(id: number): Observable<T> {
    return this.http.get<ApiResponse<T>>(`${this.url}/${id}`).pipe(map((r) => r.data));
  }
}
