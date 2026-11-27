import { Component, computed, inject } from '@angular/core';
import { IonIcon } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { lockClosed } from 'ionicons/icons';
import { AuthService } from '../../core/auth/auth.service';

/**
 * Chip fijo con la carrera (o carreras) con las que el servidor filtra lo que ve el usuario.
 * No tiene botón de cerrar: el filtro lo aplica la API y no se puede quitar.
 */
@Component({
  selector: 'app-candado-carrera',
  imports: [IonIcon],
  template: `
    @for (c of carreras(); track c.id) {
      <span class="app-chip fijo" [title]="'Filtro fijo: ' + c.nombre">
        <ion-icon name="lock-closed" aria-hidden="true"></ion-icon>
        Carrera: {{ c.nombre }}
      </span>
    }
  `,
})
export class CandadoCarreraComponent {
  private readonly auth = inject(AuthService);
  readonly carreras = computed(() => this.auth.usuario()?.carreras_filtro ?? []);

  constructor() {
    addIcons({ lockClosed });
  }
}
