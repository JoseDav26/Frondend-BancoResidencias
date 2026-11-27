import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonSelect, IonSelectOption, IonSpinner } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { Catalogos } from '../core/models/catalogo';
import { AsignacionSugerida, PropuestaProyecto } from '../core/models/inteligencia';
import { CatalogoService } from '../core/services/catalogo.service';
import { ReporteService } from '../core/services/reporte.service';
import { CandadoCarreraComponent } from '../shared/candado-carrera/candado-carrera.component';

/**
 * Propuesta de asignación de alumnos para los proyectos de la jefatura.
 * Es solo una sugerencia: «Usar esta propuesta» abre el detalle con las casillas marcadas.
 */
@Component({
  selector: 'app-asignacion-sugerida',
  imports: [IonContent, IonButton, IonSelect, IonSelectOption, IonSpinner, CandadoCarreraComponent],
  template: `
    <ion-content>
      <div class="app-container">
        <p class="app-migas">Jefatura / Asignación sugerida</p>
        <h1 class="app-page-title">Asignación sugerida</h1>
        <div class="app-filtros">
          <ion-select label="Periodo" labelPlacement="stacked" fill="outline" placeholder="Todos" (ionChange)="cargar($event.detail.value)">
            <ion-select-option [value]="null">Todos</ion-select-option>
            @for (p of catalogos()?.periodos ?? []; track p) {
              <ion-select-option [value]="p">{{ p }}</ion-select-option>
            }
          </ion-select>
        </div>
        <div class="app-filtros-activos"><app-candado-carrera /></div>

        @if (cargando()) {
          <div class="app-state"><ion-spinner></ion-spinner></div>
        } @else if (error(); as mensaje) {
          <div class="app-state"><p>{{ mensaje }}</p><ion-button (click)="cargar(null)">Reintentar</ion-button></div>
        } @else if (datos(); as d) {
          <div class="app-kpis">
            <div class="app-kpi"><strong>{{ d.resumen.proyectos }}</strong>Proyectos</div>
            <div class="app-kpi"><strong>{{ d.resumen.estudiantes_propuestos }}</strong>Alumnos propuestos</div>
            <div class="app-kpi"><strong>{{ d.resumen.estudiantes_sin_lugar }}</strong>Alumnos sin lugar</div>
            <div class="app-kpi"><strong>{{ d.resumen.afinidad_promedio }} %</strong>Afinidad promedio</div>
          </div>
          <p class="app-aviso app-seccion">
            Considera la afinidad (carrera, conocimientos e intereses), que cada alumno quede en un solo proyecto y las plazas de cada uno.
            Solo los proyectos aprobados en academia se pueden formalizar.
          </p>

          @for (p of d.proyectos; track p.proyecto_id) {
            <section class="app-card app-seccion">
              <p class="app-migas">{{ p.folio }} · {{ p.carrera }} · {{ p.estado }}</p>
              <h2 style="margin: 0 0 8px; font-size: 1.0625rem">{{ p.titulo }}</h2>
              @for (a of p.propuestos; track a.postulacion_id) {
                <div class="app-barra">
                  <span>{{ a.estudiante }} <small>({{ a.carrera }})</small></span>
                  <div class="pista"><div class="relleno" [style.width.%]="a.afinidad"></div></div>
                  <strong>{{ a.afinidad }}</strong>
                </div>
              } @empty {
                <p class="app-texto">Sin postulantes disponibles.</p>
              }
              @if (p.plazas_sin_cubrir > 0) {
                <p class="app-ayuda">{{ p.plazas_sin_cubrir }} plaza(s) sin cubrir.</p>
              }
              <div class="app-acciones">
                <ion-button size="small" [disabled]="!p.listo_para_formalizar" (click)="usar(p)">Usar esta propuesta</ion-button>
              </div>
            </section>
          }

          @if (d.sin_lugar.length > 0) {
            <section class="app-seccion app-card">
              <h2>Alumnos sin lugar</h2>
              <ul class="app-texto">
                @for (s of d.sin_lugar; track s.estudiante_id) {
                  <li>{{ s.estudiante }}: {{ s.motivo }}</li>
                }
              </ul>
            </section>
          }
        }
      </div>
    </ion-content>
  `,
})
export class AsignacionSugeridaPage {
  private readonly reportes = inject(ReporteService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly router = inject(Router);
  readonly catalogos = signal<Catalogos | null>(null);
  readonly datos = signal<AsignacionSugerida | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  ionViewWillEnter() {
    this.catalogoService.obtener().subscribe({ next: (c) => this.catalogos.set(c) });
    this.cargar(null);
  }

  cargar(periodo: string | null) {
    this.cargando.set(true);
    this.error.set(null);
    this.reportes.asignacionSugerida(periodo ?? undefined).subscribe({
      next: (d) => {
        this.datos.set(d);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  usar(p: PropuestaProyecto) {
    this.router.navigate(['/proyecto', p.proyecto_id], { queryParams: { sugeridos: p.propuestos.map((a) => a.postulacion_id).join(',') } });
  }
}
