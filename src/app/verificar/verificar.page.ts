import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { IonContent, IonSpinner } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { Verificacion } from '../core/models/proyecto';
import { ReporteService } from '../core/services/reporte.service';

/** Página pública a la que lleva el QR de la ficha PDF. No pide sesión. */
@Component({
  selector: 'app-verificar',
  imports: [DatePipe, IonContent, IonSpinner],
  template: `
    <ion-content>
      <div class="app-container" style="max-width: 720px">
        <p class="app-migas">Instituto Tecnológico de Salina Cruz</p>
        <h1 class="app-page-title">Verificación de ficha de proyecto</h1>
        @if (error(); as mensaje) {
          <div class="app-card app-state"><h2>Ficha no válida</h2><p>{{ mensaje }}</p></div>
        } @else if (datos(); as v) {
          <div class="app-card">
            <p class="app-chip" [class.estado-asignado]="v.vigente" [class.estado-rechazado]="!v.vigente">
              {{ v.vigente ? 'Ficha vigente' : 'Ficha no vigente' }}
            </p>
            <dl class="app-datos">
              <dt>Folio</dt><dd>{{ v.folio }}</dd>
              <dt>Proyecto</dt><dd>{{ v.titulo }}</dd>
              <dt>Periodo</dt><dd>{{ v.periodo }}</dd>
              <dt>Estado</dt><dd>{{ v.estado_label }}</dd>
              <dt>Departamento</dt><dd>{{ v.departamento }}</dd>
              <dt>Carreras</dt><dd>{{ v.carreras || v.carrera }}</dd>
              <dt>Empresa u organismo</dt><dd>{{ v.organismo ?? 'Proyecto interno' }}</dd>
              <dt>Docente asesor</dt><dd>{{ v.docente_asesor ?? 'Sin asignar' }}</dd>
              <dt>Alumnos</dt><dd>{{ v.estudiantes_asignados }} de {{ v.num_estudiantes }}</dd>
            </dl>
          </div>
          <section class="app-seccion app-card">
            <h2>Historial de validación</h2>
            <ul class="app-texto">
              @for (h of v.historial; track h.id) {
                <li>{{ h.created_at | date: 'dd/MM/yyyy' }} · {{ h.estado_label }} · {{ h.responsable }}</li>
              }
            </ul>
          </section>
        } @else {
          <div class="app-state"><ion-spinner></ion-spinner></div>
        }
      </div>
    </ion-content>
  `,
})
export class VerificarPage implements OnInit {
  private readonly reportes = inject(ReporteService);
  readonly token = input.required<string>();
  readonly datos = signal<Verificacion | null>(null);
  readonly error = signal<string | null>(null);

  ngOnInit() {
    this.reportes.verificar(this.token()).subscribe({
      next: (v) => this.datos.set(v),
      error: (e: ApiError) => this.error.set(e.status === 404 ? 'El código no corresponde a ninguna ficha emitida por el Instituto.' : e.message),
    });
  }
}
