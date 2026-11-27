import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

/**
 * Los PDF, reportes y documentos piden el token, y window.open no lo puede enviar.
 * Por eso se descargan con HttpClient (que pasa por el interceptor) y se guardan como archivo.
 */
@Injectable({ providedIn: 'root' })
export class DescargaService {
  private readonly http = inject(HttpClient);

  descargar(url: string, nombre: string): Observable<void> {
    return this.http.get(url, { responseType: 'blob' }).pipe(
      map((archivo) => {
        const direccion = URL.createObjectURL(archivo);
        const enlace = document.createElement('a');
        enlace.href = direccion;
        enlace.download = nombre;
        enlace.click();
        setTimeout(() => URL.revokeObjectURL(direccion), 1000);
      }),
    );
  }
}
