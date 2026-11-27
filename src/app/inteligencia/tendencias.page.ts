import { Component, computed, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonSpinner } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { Tendencia, Tendencias } from '../core/models/inteligencia';
import { ReporteService } from '../core/services/reporte.service';

interface Punto {
  x: number;
  y: number;
  etiqueta: string;
  valor: number;
}

/** Demanda por periodo, proyección del siguiente y áreas de oportunidad. */
@Component({
  selector: 'app-tendencias',
  imports: [IonContent, IonButton, IonSpinner],
  template: `
    <ion-content>
      <div class="app-container">
        <p class="app-migas">Tendencias</p>
        <h1 class="app-page-title">Tendencias y proyección</h1>
        @if (cargando()) {
          <div class="app-state"><ion-spinner></ion-spinner></div>
        } @else if (error(); as mensaje) {
          <div class="app-state"><p>{{ mensaje }}</p><ion-button (click)="cargar()">Reintentar</ion-button></div>
        } @else if (datos(); as d) {
          <div class="app-kpis">
            <div class="app-kpi"><strong>{{ d.proyeccion.proyectos.valor }}</strong>Proyectos estimados para {{ d.siguiente_periodo }} {{ flecha(d.proyeccion.proyectos.tendencia) }}</div>
            <div class="app-kpi"><strong>{{ d.proyeccion.plazas.valor }}</strong>Plazas estimadas {{ flecha(d.proyeccion.plazas.tendencia) }}</div>
            <div class="app-kpi"><strong>{{ oportunidades() }}</strong>Áreas de oportunidad</div>
          </div>

          <section class="app-seccion app-card">
            <h2>Proyectos por periodo</h2>
            <svg viewBox="0 0 640 220" role="img" aria-label="Proyectos por periodo y proyección" style="width: 100%; height: auto">
              <line x1="40" y1="190" x2="620" y2="190" stroke="currentColor" stroke-opacity="0.2" />
              @if (puntos().length > 1) {
                <polyline [attr.points]="linea()" fill="none" stroke="#1b63d1" stroke-width="3" />
              }
              @if (proyeccion(); as pr) {
                <line [attr.x1]="pr.desde.x" [attr.y1]="pr.desde.y" [attr.x2]="pr.hasta.x" [attr.y2]="pr.hasta.y" stroke="#1b63d1" stroke-width="3" stroke-dasharray="6 6" />
                <circle [attr.cx]="pr.hasta.x" [attr.cy]="pr.hasta.y" r="5" fill="#ffffff" stroke="#1b63d1" stroke-width="2" />
                <text [attr.x]="pr.hasta.x" [attr.y]="pr.hasta.y - 12" text-anchor="middle" font-size="13" fill="currentColor">{{ pr.hasta.valor }}</text>
                <text [attr.x]="pr.hasta.x" y="210" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity="0.7">{{ pr.hasta.etiqueta }}</text>
              }
              @for (p of puntos(); track p.etiqueta) {
                <circle [attr.cx]="p.x" [attr.cy]="p.y" r="5" fill="#1b63d1" />
                <text [attr.x]="p.x" [attr.y]="p.y - 12" text-anchor="middle" font-size="13" fill="currentColor">{{ p.valor }}</text>
                <text [attr.x]="p.x" y="210" text-anchor="middle" font-size="12" fill="currentColor" fill-opacity="0.7">{{ p.etiqueta }}</text>
              }
            </svg>
            <p class="app-ayuda">Línea continua: periodos registrados. Punteada: estimación. {{ d.nota }}</p>
          </section>

          <div class="app-dos-columnas">
            <section class="app-seccion app-card">
              <h2>Áreas del conocimiento</h2>
              <table class="app-tabla">
                <thead><tr><th>Área</th><th class="numero">Total</th><th class="numero">Próximo</th><th>Tendencia</th></tr></thead>
                <tbody>
                  @for (a of d.areas; track a.clave) {
                    <tr style="cursor: default"><td>{{ a.nombre }}</td><td class="numero">{{ a.total }}</td><td class="numero">{{ a.proyeccion }}</td><td>{{ flecha(a.tendencia) }} {{ a.tendencia }}</td></tr>
                  }
                </tbody>
              </table>
            </section>
            <section class="app-seccion app-card">
              <h2>Carreras</h2>
              <table class="app-tabla">
                <thead><tr><th>Carrera</th><th class="numero">Total</th><th class="numero">Próximo</th><th>Tendencia</th></tr></thead>
                <tbody>
                  @for (c of d.carreras; track c.id) {
                    <tr style="cursor: default"><td>{{ c.nombre }}</td><td class="numero">{{ c.total }}</td><td class="numero">{{ c.proyeccion }}</td><td>{{ flecha(c.tendencia) }} {{ c.tendencia }}</td></tr>
                  }
                </tbody>
              </table>
            </section>
          </div>

          <section class="app-seccion app-card">
            <h2>Demanda contra oferta de conocimientos</h2>
            <p class="app-ayuda">En ámbar: lo piden más proyectos de los que hay alumnos que lo declaran.</p>
            @for (p of d.perfiles; track p.conocimiento) {
              <div class="app-barra">
                <span>{{ p.conocimiento }} <small>({{ p.estudiantes_que_lo_tienen }} alumnos)</small></span>
                <div class="pista"><div class="relleno" [class.ambar]="p.area_de_oportunidad" [style.width.%]="(p.proyectos_que_lo_piden / maximoDemanda()) * 100"></div></div>
                <strong>{{ p.proyectos_que_lo_piden }}</strong>
              </div>
            }
          </section>
        }
      </div>
    </ion-content>
  `,
})
export class TendenciasPage {
  private readonly reportes = inject(ReporteService);
  readonly datos = signal<Tendencias | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  readonly oportunidades = computed(() => (this.datos()?.perfiles ?? []).filter((p) => p.area_de_oportunidad).length);
  readonly maximoDemanda = computed(() => Math.max(1, ...(this.datos()?.perfiles ?? []).map((p) => p.proyectos_que_lo_piden)));

  /** Puntos de la gráfica: un periodo cada tanto, más el lugar de la proyección. */
  readonly puntos = computed<Punto[]>(() => {
    const d = this.datos();
    if (!d) return [];
    const valores = d.serie.map((s) => s.proyectos);
    const maximo = Math.max(1, d.proyeccion.proyectos.valor, ...valores);
    const pasos = d.serie.length; // la proyección ocupa el último lugar
    return d.serie.map((s, i) => ({
      x: 60 + (i * 540) / Math.max(1, pasos),
      y: 180 - (s.proyectos / maximo) * 140,
      etiqueta: s.periodo,
      valor: s.proyectos,
    }));
  });

  readonly linea = computed(() => this.puntos().map((p) => `${p.x},${p.y}`).join(' '));

  readonly proyeccion = computed(() => {
    const d = this.datos();
    const puntos = this.puntos();
    if (!d || puntos.length === 0 || !d.siguiente_periodo) return null;
    const maximo = Math.max(1, d.proyeccion.proyectos.valor, ...d.serie.map((s) => s.proyectos));
    const hasta: Punto = { x: 600, y: 180 - (d.proyeccion.proyectos.valor / maximo) * 140, etiqueta: d.siguiente_periodo, valor: d.proyeccion.proyectos.valor };
    return { desde: puntos[puntos.length - 1], hasta };
  });

  ionViewWillEnter() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    this.reportes.tendencias().subscribe({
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

  flecha(t: Tendencia): string {
    return t === 'sube' ? '↑' : t === 'baja' ? '↓' : '→';
  }
}
