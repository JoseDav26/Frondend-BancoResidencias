import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { IonButton, IonContent, IonSpinner } from '@ionic/angular';
import { AuthService } from '../core/auth/auth.service';

/**
 * Microsoft regresa aquí a través de la API: /auth/microsoft#token=… o #error=….
 * El token viaja en el fragmento (#), que el navegador no envía a ningún servidor.
 */
@Component({
  selector: 'app-microsoft',
  imports: [RouterLink, IonContent, IonButton, IonSpinner],
  template: `
    <ion-content>
      <div class="app-container">
        @if (error(); as mensaje) {
          <div class="app-state app-card">
            <h2>No pudimos iniciar tu sesión</h2>
            <p>{{ mensaje }}</p>
            <ion-button routerLink="/login">Volver a intentar</ion-button>
          </div>
        } @else {
          <div class="app-state">
            <ion-spinner></ion-spinner>
            <h2>Validando tu cuenta…</h2>
          </div>
        }
      </div>
    </ion-content>
  `,
})
export class MicrosoftPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly error = signal<string | null>(null);

  ngOnInit() {
    const datos = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    // Se borra el fragmento para que el token no quede en el historial.
    history.replaceState(null, '', window.location.pathname);
    const token = datos.get('token');
    if (!token) {
      this.error.set(datos.get('error') ?? 'Microsoft no devolvió una sesión.');
      return;
    }
    this.auth.entrarConToken(token).subscribe({
      next: () => this.router.navigateByUrl(this.auth.inicio(), { replaceUrl: true }),
      error: () => {
        this.auth.olvidarSesion();
        this.error.set('La sesión no es válida. Intenta de nuevo.');
      },
    });
  }
}
