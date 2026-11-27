import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AlertController, IonButton, IonContent, IonSpinner, ToastController } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { ETIQUETA_POSTULACION, Postulacion } from '../core/models/postulacion';
import { EstudianteService } from '../core/services/estudiante.service';
import { ProyectoService } from '../core/services/proyecto.service';
import { EstadoBadgeComponent } from '../shared/estado-badge/estado-badge.component';

@Component({
  selector: 'app-mis-postulaciones',
  imports: [DatePipe, RouterLink, IonContent, IonButton, IonSpinner, EstadoBadgeComponent],
  template: `
    <ion-content>
      <div class="app-container">
        <p class="app-migas">Alumno / Mis postulaciones</p>
        <h1 class="app-page-title">Mis postulaciones</h1>
        @if (cargando()) {
          <div class="app-state"><ion-spinner></ion-spinner></div>
        } @else if (error(); as mensaje) {
          <div class="app-state"><p>{{ mensaje }}</p><ion-button (click)="cargar()">Reintentar</ion-button></div>
        } @else if (items().length === 0) {
          <div class="app-state">
            <h2>Aún no te postulas</h2>
            <p>Revisa el banco o tus recomendaciones y elige un proyecto.</p>
            <ion-button routerLink="/recomendados">Ver recomendados</ion-button>
          </div>
        } @else {
          <div class="app-card" style="padding: 0; overflow-x: auto">
            <table class="app-tabla">
              <thead>
                <tr><th>Folio</th><th>Proyecto</th><th>Fecha</th><th class="numero">Afinidad</th><th>Estado</th><th>Observaciones</th><th></th></tr>
              </thead>
              <tbody>
                @for (p of items(); track p.id) {
                  <tr [routerLink]="['/proyecto', p.proyecto_id]">
                    <td>{{ p.proyecto?.folio }}</td>
                    <td>{{ p.proyecto?.titulo }}</td>
                    <td>{{ p.created_at | date: 'dd/MM/yyyy' }}</td>
                    <td class="numero">{{ p.afinidad }} %</td>
                    <td><app-estado-badge [estado]="p.estado" [etiqueta]="etiquetas[p.estado]" /></td>
                    <td>{{ p.observaciones ?? '—' }}</td>
                    <td>
                      @if (p.estado === 'en_revision') {
                        <ion-button fill="clear" color="danger" size="small" (click)="confirmarCancelacion(p, $event)">Cancelar</ion-button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </ion-content>
  `,
})
export class MisPostulacionesPage {
  private readonly auth = inject(AuthService);
  private readonly estudiantes = inject(EstudianteService);
  private readonly proyectos = inject(ProyectoService);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);
  readonly etiquetas = ETIQUETA_POSTULACION;
  readonly items = signal<Postulacion[]>([]);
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
    this.estudiantes.postulaciones(id).subscribe({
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

  async confirmarCancelacion(p: Postulacion, evento: Event) {
    evento.stopPropagation();
    const alerta = await this.alertas.create({
      header: 'Cancelar postulación',
      message: `¿Cancelar tu postulación a «${p.proyecto?.titulo}»?`,
      buttons: [
        { text: 'No', role: 'cancel' },
        {
          text: 'Sí, cancelar',
          role: 'destructive',
          handler: () =>
            this.proyectos.cancelarPostulacion(p.id).subscribe({
              next: () => this.cargar(),
              error: async (e: ApiError) => (await this.toasts.create({ message: e.message, color: 'danger', duration: 3500, position: 'top' })).present(),
            }),
        },
      ],
    });
    await alerta.present();
  }
}
