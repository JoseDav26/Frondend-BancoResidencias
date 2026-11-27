import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { bookmark, bookmarkOutline } from 'ionicons/icons';
import { Proyecto } from '../../core/models/proyecto';
import { EstadoBadgeComponent } from '../estado-badge/estado-badge.component';

/** Tarjeta del banco de proyectos. El botón Guardar solo aparece si `puedeGuardar`. */
@Component({
  selector: 'app-tarjeta-proyecto',
  imports: [RouterLink, IonButton, IonIcon, EstadoBadgeComponent],
  template: `
    @let p = proyecto();
    <article class="app-card app-tarjeta-proyecto">
      <span class="folio">{{ p.folio }} · {{ p.tipo === 'externo' ? 'Externo' : 'Interno' }}</span>
      <h3>{{ p.titulo }}</h3>
      <span class="organismo">{{ p.organismo ?? p.departamento ?? 'Proyecto interno' }}</span>
      <div>
        <app-estado-badge [estado]="p.estado" [etiqueta]="p.estado_label" />
        <span class="app-chip">{{ p.plazas_disponibles }} de {{ p.num_estudiantes }} lugares</span>
      </div>
      <div class="meta">
        {{ p.area_nombre }}<br />
        {{ p.carreras_nombres ?? p.carrera }}<br />
        {{ p.ubicacion ?? 'Salina Cruz, Oax.' }} · {{ p.modalidad_label }}
      </div>
      @if (detalle(); as extra) {
        <div class="meta">{{ extra }}</div>
      }
      <div class="acciones">
        <ion-button fill="clear" size="small" [routerLink]="['/proyecto', p.id]">Ver detalles</ion-button>
        @if (puedeGuardar()) {
          <ion-button fill="clear" size="small" (click)="alternarGuardado.emit(p)">
            <ion-icon slot="start" [name]="p.guardado ? 'bookmark' : 'bookmark-outline'"></ion-icon>
            {{ p.guardado ? 'Guardado' : 'Guardar' }}
          </ion-button>
        }
      </div>
    </article>
  `,
})
export class TarjetaProyectoComponent {
  readonly proyecto = input.required<Proyecto>();
  readonly puedeGuardar = input(false);
  /** Texto adicional, por ejemplo la afinidad en Recomendados. */
  readonly detalle = input<string | null>(null);
  readonly alternarGuardado = output<Proyecto>();

  constructor() {
    addIcons({ bookmark, bookmarkOutline });
  }
}
