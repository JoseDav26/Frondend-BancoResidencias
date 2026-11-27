import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiResponse } from '../api/api.models';
import { WritableApiService } from '../api/writable-api.service';
import { Postulacion } from '../models/postulacion';
import { AsignacionPayload, Documento, Proyecto, ProyectoPayload, TransicionPayload } from '../models/proyecto';

@Injectable({ providedIn: 'root' })
export class ProyectoService extends WritableApiService<Proyecto, ProyectoPayload> {
  protected readonly resource = 'proyecto';

  transicion(id: number, payload: TransicionPayload): Observable<Proyecto> {
    return this.http.post<ApiResponse<Proyecto>>(`${this.url}/${id}/transicion`, payload).pipe(map((r) => r.data));
  }

  asignacion(id: number, payload: AsignacionPayload): Observable<Proyecto> {
    return this.http.post<ApiResponse<Proyecto>>(`${this.url}/${id}/asignacion`, payload).pipe(map((r) => r.data));
  }

  postulaciones(id: number): Observable<Postulacion[]> {
    return this.http.get<ApiResponse<Postulacion[]>>(`${this.url}/${id}/postulacion`).pipe(map((r) => r.data));
  }

  /** El alumno de la sesión se postula; la API toma su id de la sesión. */
  postular(id: number, motivacion: string | null): Observable<Postulacion> {
    return this.http
      .post<ApiResponse<Postulacion>>(`${this.url}/${id}/postulacion`, { motivacion })
      .pipe(map((r) => r.data));
  }

  cancelarPostulacion(postulacionId: number): Observable<void> {
    return this.http.delete<ApiResponse<unknown>>(`${this.apiUrl}/postulacion/${postulacionId}`).pipe(map(() => undefined));
  }

  guardados(): Observable<Proyecto[]> {
    return this.http.get<ApiResponse<Proyecto[]>>(`${this.apiUrl}/guardados`).pipe(map((r) => r.data));
  }

  guardar(id: number): Observable<void> {
    return this.http.post<ApiResponse<unknown>>(`${this.url}/${id}/guardar`, {}).pipe(map(() => undefined));
  }

  quitarGuardado(id: number): Observable<void> {
    return this.http.delete<ApiResponse<unknown>>(`${this.url}/${id}/guardar`).pipe(map(() => undefined));
  }

  adjuntar(id: number, archivo: File): Observable<Documento> {
    const datos = new FormData();
    datos.append('archivo', archivo);
    return this.http.post<ApiResponse<Documento>>(`${this.url}/${id}/documento`, datos).pipe(map((r) => r.data));
  }

  eliminarDocumento(documentoId: number): Observable<void> {
    return this.http.delete<ApiResponse<unknown>>(`${this.apiUrl}/documento/${documentoId}`).pipe(map(() => undefined));
  }

  /** Dirección del formato PDF; se descarga con DescargaService porque pide el token. */
  pdfUrl(id: number): string {
    return `${this.url}/${id}/pdf?descargar=1`;
  }
}
