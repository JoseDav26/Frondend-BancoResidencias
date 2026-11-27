import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { API_BASE_URL } from '../api/api-config';
import { ApiResponse } from '../api/api.models';
import { ProyectoPayload, RevisionAsistente } from '../models/proyecto';

@Injectable({ providedIn: 'root' })
export class AsistenteService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_BASE_URL);

  revisar(propuesta: Partial<ProyectoPayload>): Observable<RevisionAsistente> {
    return this.http
      .post<ApiResponse<RevisionAsistente>>(`${this.apiUrl}/asistente/revisar`, propuesta)
      .pipe(map((r) => r.data));
  }

  sugerir(campo: string, propuesta: Partial<ProyectoPayload>): Observable<string> {
    return this.http
      .post<ApiResponse<{ campo: string; texto: string; ia: boolean }>>(`${this.apiUrl}/asistente/sugerir`, { ...propuesta, campo })
      .pipe(map((r) => r.data.texto));
  }
}
