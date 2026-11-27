import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonSpinner } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { Notificacion } from '../core/models/reporte';
import { ReporteService } from '../core/services/reporte.service';

@Component({
  selector: 'app-notificaciones',
  imports: [DatePipe, IonContent, IonButton, IonSpinner],
  template: `
    <ion-content>
      <div class="app-container" style="max-width: 820px">
        <p class="app-migas">Notificaciones</p>
        <h1 class="app-page-title">Notificaciones</h1>
        @if (cargando()) {
          <div class="app-state"><ion-spinner></ion-spinner></div>
        } @else if (error(); as mensaje) {
          <div class="app-state"><p>{{ mensaje }}</p><ion-button (click)="cargar()">Reintentar</ion-button></div>
        } @else {
          <p class="app-ayuda">{{ noLeidas() }} sin leer</p>
          @for (n of items(); track n.id) {
            <article class="app-card app-seccion" [style.border-left]="n.leida ? '' : '4px solid var(--ion-color-primary)'">
              <p class="app-migas">{{ n.created_at | date: 'dd/MM/yyyy HH:mm' }}</p>
              <h2 style="margin: 0 0 6px; font-size: 1rem">{{ n.titulo }}</h2>
              <p class="app-texto">{{ n.mensaje }}</p>
              @if (!n.leida) {
                <ion-button size="small" fill="clear" (click)="leer(n)">Marcar como leída</ion-button>
              }
            </article>
          } @empty {
            <div class="app-state"><h2>Sin notificaciones</h2><p>Aquí verás los cambios de estado de tus proyectos y postulaciones.</p></div>
          }
        }
      </div>
    </ion-content>
  `,
})
export class NotificacionesPage {
  private readonly reportes = inject(ReporteService);
  readonly items = signal<Notificacion[]>([]);
  readonly noLeidas = signal(0);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  ionViewWillEnter() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    this.reportes.bandeja().subscribe({
      next: (b) => {
        this.items.set(b.items);
        this.noLeidas.set(b.no_leidas);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  leer(n: Notificacion) {
    this.reportes.marcarLeida(n.id).subscribe({
      next: (actualizada) => {
        this.items.update((lista) => lista.map((x) => (x.id === n.id ? actualizada : x)));
        this.noLeidas.update((v) => Math.max(0, v - 1));
      },
    });
  }
}
