import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonSpinner } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { Recomendacion } from '../core/models/postulacion';
import { EstudianteService } from '../core/services/estudiante.service';
import { CandadoCarreraComponent } from '../shared/candado-carrera/candado-carrera.component';

/** Proyectos abiertos de su carrera ordenados por afinidad con sus conocimientos e intereses. */
@Component({
  selector: 'app-recomendados',
  imports: [RouterLink, IonContent, IonButton, IonSpinner, CandadoCarreraComponent],
  template: `
    <ion-content>
      <div class="app-container">
        <p class="app-migas">Alumno / Recomendados para mí</p>
        <h1 class="app-page-title">Recomendados para mí</h1>
        <div class="app-filtros-activos"><app-candado-carrera /></div>
        @if (cargando()) {
          <div class="app-state"><ion-spinner></ion-spinner></div>
        } @else if (error(); as mensaje) {
          <div class="app-state"><p>{{ mensaje }}</p><ion-button (click)="cargar()">Reintentar</ion-button></div>
        } @else if (items().length === 0) {
          <div class="app-state">
            <h2>Aún no hay recomendaciones</h2>
            <p>Agrega conocimientos e intereses en Mi cuenta para que el sistema encuentre proyectos afines.</p>
            <ion-button routerLink="/mi-cuenta">Ir a Mi cuenta</ion-button>
          </div>
        }
        <div class="app-grid">
          @for (r of items(); track r.proyecto.id) {
            <article class="app-card app-tarjeta-proyecto">
              <span class="folio">{{ r.proyecto.folio }}</span>
              <h3>{{ r.proyecto.titulo }}</h3>
              <span class="organismo">{{ r.proyecto.organismo ?? r.proyecto.departamento }}</span>
              <div>
                <strong>Afinidad {{ r.afinidad }} %</strong> · nivel {{ r.nivel }}
                <div class="app-afinidad"><span [style.width.%]="r.afinidad"></span></div>
              </div>
              <ul class="meta" style="padding-left: 18px; margin: 0">
                @for (razon of r.razones; track $index) {
                  <li>{{ razon }}</li>
                }
              </ul>
              <div class="acciones">
                <ion-button size="small" [routerLink]="['/proyecto', r.proyecto.id]">Ver y postularme</ion-button>
              </div>
            </article>
          }
        </div>
      </div>
    </ion-content>
  `,
})
export class RecomendadosPage {
  private readonly auth = inject(AuthService);
  private readonly estudiantes = inject(EstudianteService);
  readonly items = signal<Recomendacion[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  ionViewWillEnter() {
    this.cargar();
  }

  cargar() {
    const id = this.auth.usuario()?.estudiante_id;
    if (!id) return;
    this.cargando.set(true);
    this.error.set(null);
    this.estudiantes.recomendaciones(id).subscribe({
      next: (lista) => {
        this.items.set(lista);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }
}
