import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_BASE_URL } from '../api/api-config';
import { ApiResponse } from '../api/api.models';

export interface MensajeChat {
  role: 'user' | 'assistant';
  content: string;
}

export interface RespuestaAgente {
  respuesta: string;
  /** Herramientas que consultó el agente, por ejemplo mis_recomendaciones. */
  herramientas: string[];
}

@Injectable({ providedIn: 'root' })
export class AgenteService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_BASE_URL);

  /** Envía los últimos mensajes; la API acepta hasta 20 y deben empezar con uno del usuario. */
  chat(historial: MensajeChat[]): Observable<RespuestaAgente> {
    let ventana = historial.slice(-20);
    while (ventana.length > 0 && ventana[0].role !== 'user') {
      ventana = ventana.slice(1);
    }
    return this.http
      .post<ApiResponse<RespuestaAgente>>(`${this.apiUrl}/agente/chat`, { mensajes: ventana })
      .pipe(map((r) => r.data));
  }
}
