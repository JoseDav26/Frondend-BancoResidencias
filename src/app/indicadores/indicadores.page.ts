import { Component, computed, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonSelect, IonSelectOption, IonSpinner, ToastController } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { Catalogos } from '../core/models/catalogo';
import { Conteo, FiltrosReporte, Indicadores } from '../core/models/reporte';
import { CatalogoService } from '../core/services/catalogo.service';
import { DescargaService } from '../core/services/descarga.service';
import { ReporteService } from '../core/services/reporte.service';
import { CandadoCarreraComponent } from '../shared/candado-carrera/candado-carrera.component';

@Component({
  selector: 'app-indicadores',
  imports: [IonContent, IonSelect, IonSelectOption, IonButton, IonSpinner, CandadoCarreraComponent],
  template: `
    <ion-content>
      <div class="app-container">
        <p class="app-migas">Indicadores y reportes</p>
        <h1 class="app-page-title">Indicadores y reportes</h1>
        <div class="app-filtros">
          <ion-select label="Periodo" labelPlacement="stacked" fill="outline" placeholder="Todos" (ionChange)="fijar('periodo', $event.detail.value)">
            <ion-select-option [value]="null">Todos</ion-select-option>
            @for (p of catalogos()?.periodos ?? []; track p) {
              <ion-select-option [value]="p">{{ p }}</ion-select-option>
            }
          </ion-select>
          <ion-select label="Departamento" labelPlacement="stacked" fill="outline" placeholder="Todos" (ionChange)="fijar('departamento_id', $event.detail.value)">
            <ion-select-option [value]="null">Todos</ion-select-option>
            @for (d of catalogos()?.departamentos ?? []; track d.id) {
              <ion-select-option [value]="d.id">{{ d.nombre }}</ion-select-option>
            }
          </ion-select>
          <ion-select label="Tipo" labelPlacement="stacked" fill="outline" placeholder="Todos" (ionChange)="fijar('tipo', $event.detail.value)">
            <ion-select-option [value]="null">Todos</ion-select-option>
            <ion-select-option value="interno">Interno</ion-select-option>
            <ion-select-option value="externo">Externo</ion-select-option>
          </ion-select>
        </div>
        <div class="app-filtros-activos">
          @if (conCandado()) {
            <app-candado-carrera />
          }
          <ion-button size="small" fill="outline" (click)="descargar('excel')">Descargar Excel</ion-button>
          <ion-button size="small" fill="outline" (click)="descargar('pdf')">Descargar PDF</ion-button>
        </div>

        @if (cargando()) {
          <div class="app-state"><ion-spinner></ion-spinner></div>
        } @else if (error(); as mensaje) {
          <div class="app-state"><p>{{ mensaje }}</p><ion-button (click)="cargar()">Reintentar</ion-button></div>
        } @else if (datos(); as d) {
          <div class="app-kpis">
            <div class="app-kpi"><strong>{{ d.total_proyectos }}</strong>Proyectos</div>
            <div class="app-kpi"><strong>{{ d.proyectos_disponibles }}</strong>Disponibles</div>
            <div class="app-kpi"><strong>{{ d.plazas_ocupadas }} / {{ d.plazas_ofertadas }}</strong>Plazas ocupadas</div>
            <div class="app-kpi"><strong>{{ d.total_postulaciones }}</strong>Postulaciones</div>
            <div class="app-kpi"><strong>{{ d.estudiantes_asignados }}</strong>Alumnos asignados</div>
            <div class="app-kpi"><strong>{{ d.organismos_participantes }}</strong>Empresas participantes</div>
          </div>
          <div class="app-dos-columnas">
            @for (g of graficas(); track g.titulo) {
              <section class="app-seccion app-card">
                <h2>{{ g.titulo }}</h2>
                @for (fila of g.filas; track fila.nombre) {
                  <div class="app-barra">
                    <span>{{ fila.nombre }}</span>
                    <div class="pista"><div class="relleno" [style.width.%]="(fila.total / g.maximo) * 100"></div></div>
                    <strong>{{ fila.total }}</strong>
                  </div>
                } @empty {
                  <p class="app-texto">Sin datos.</p>
                }
              </section>
            }
          </div>
        }
      </div>
    </ion-content>
  `,
})
export class IndicadoresPage {
  private readonly reportes = inject(ReporteService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly descargas = inject(DescargaService);
  private readonly auth = inject(AuthService);
  private readonly toasts = inject(ToastController);

  readonly catalogos = signal<Catalogos | null>(null);
  readonly datos = signal<Indicadores | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly conCandado = computed(() => this.auth.usuario()?.rol === 'jefe_carrera');
  private filtros: FiltrosReporte = {};

  readonly graficas = computed(() => {
    const d = this.datos();
    if (!d) return [];
    const grafica = (titulo: string, filas: Conteo[]) => ({ titulo, filas, maximo: Math.max(1, ...filas.map((f) => f.total)) });
    return [
      grafica('Por estado', d.por_estado),
      grafica('Por carrera', d.por_carrera),
      grafica('Por departamento', d.por_departamento),
      grafica('Por empresa u organismo', d.por_organismo),
    ];
  });

  ionViewWillEnter() {
    this.catalogoService.obtener().subscribe({ next: (c) => this.catalogos.set(c) });
    this.cargar();
  }

  fijar(campo: keyof FiltrosReporte, valor: string | number | null) {
    this.filtros = { ...this.filtros, [campo]: valor ?? undefined };
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    this.reportes.indicadores(this.filtros).subscribe({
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

  descargar(formato: 'excel' | 'pdf') {
    const nombre = formato === 'excel' ? 'reporte-proyectos.csv' : 'reporte-proyectos.pdf';
    this.descargas.descargar(this.reportes.descargaUrl(formato, this.filtros), nombre).subscribe({
      error: async (e: ApiError) => (await this.toasts.create({ message: e.message, color: 'danger', duration: 3500, position: 'top' })).present(),
    });
  }
}
