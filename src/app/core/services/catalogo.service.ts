import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';
import { API_BASE_URL } from '../api/api-config';
import { ApiResponse } from '../api/api.models';
import { Catalogos } from '../models/catalogo';

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_BASE_URL);
  private cache?: Observable<Catalogos>;

  /** Se pide una vez y se reutiliza en todas las pantallas. */
  obtener(): Observable<Catalogos> {
    this.cache ??= this.http.get<ApiResponse<Catalogos>>(`${this.apiUrl}/catalogos`).pipe(
      map((r) => r.data),
      shareReplay(1),
    );
    return this.cache;
  }

  /** Después de registrar una empresa o un docente, para que aparezca en las listas. */
  recargar(): void {
    this.cache = undefined;
  }
}
