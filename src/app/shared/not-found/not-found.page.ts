import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent } from '@ionic/angular';
import { AuthService } from '../../core/auth/auth.service';

/** Pantalla para 404. La ruta a la que se vuelve llega por query param `volver`. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, IonContent, IonButton],
  template: `
    <ion-content>
      <div class="app-container">
        <div class="app-state">
          <h2>No encontramos lo que buscabas</h2>
          <p>El registro no existe, ya fue eliminado o no tienes permiso para verlo.</p>
          <ion-button [routerLink]="volver() || auth.inicio()">Volver</ion-button>
        </div>
      </div>
    </ion-content>
  `,
})
export class NotFoundPage {
  readonly auth = inject(AuthService);
  readonly volver = input('');
}
