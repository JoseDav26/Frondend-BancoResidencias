import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiResponse } from '../api/api.models';
import { ReadOnlyApiService } from '../api/read-only-api.service';
import { Estudiante } from '../models/estudiante';
import { Postulacion, Recomendacion } from '../models/postulacion';

@Injectable({ providedIn: 'root' })
export class EstudianteService extends ReadOnlyApiService<Estudiante> {
  protected readonly resource = 'estudiante';

  postulaciones(id: number): Observable<Postulacion[]> {
    return this.http.get<ApiResponse<Postulacion[]>>(`${this.url}/${id}/postulaciones`).pipe(map((r) => r.data));
  }

  recomendaciones(id: number): Observable<Recomendacion[]> {
    return this.http.get<ApiResponse<Recomendacion[]>>(`${this.url}/${id}/recomendaciones`).pipe(map((r) => r.data));
  }
}
