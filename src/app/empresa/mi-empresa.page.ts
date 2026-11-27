import { Component, OnInit, inject, signal } from '@angular/core';
import { IonContent, IonSpinner } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { Registro, RegistroService } from '../core/services/registro.service';

/** Datos de la empresa de la sesión, de solo lectura. Los corrige Vinculación. */
@Component({
  selector: 'app-mi-empresa',
  imports: [IonContent, IonSpinner],
  template: `
    <ion-content>
      <div class="app-container" style="max-width: 760px">
        <p class="app-migas">Empresa / Datos de mi empresa</p>
        <h1 class="app-page-title">Datos de mi empresa</h1>
        @if (error(); as mensaje) {
          <div class="app-state"><p>{{ mensaje }}</p></div>
        } @else if (empresa(); as e) {
          <div class="app-card">
            <dl class="app-datos">
              <dt>Razón social</dt><dd>{{ e['nombre'] }}</dd>
              <dt>Nombre comercial</dt><dd>{{ e['nombre_comercial'] ?? '—' }}</dd>
              <dt>RFC</dt><dd>{{ e['rfc'] ?? '—' }}</dd>
              <dt>Giro</dt><dd>{{ e['giro_label'] ?? '—' }}</dd>
              <dt>Dirección</dt><dd>{{ e['direccion'] ?? '—' }}</dd>
              <dt>Municipio y entidad</dt><dd>{{ e['municipio'] ?? '—' }}, {{ e['estado_republica'] ?? '—' }}</dd>
              <dt>Contacto</dt><dd>{{ e['contacto'] }} · {{ e['cargo_contacto'] ?? '' }}</dd>
              <dt>Correo</dt><dd>{{ e['correo'] }}</dd>
              <dt>Teléfono</dt><dd>{{ e['telefono'] ?? '—' }}</dd>
              <dt>Proyectos registrados</dt><dd>{{ e['proyectos_count'] ?? 0 }}</dd>
            </dl>
          </div>
          <p class="app-aviso app-seccion">Para corregir estos datos, comunícate con Gestión Tecnológica y Vinculación.</p>
        } @else {
          <div class="app-state"><ion-spinner></ion-spinner></div>
        }
      </div>
    </ion-content>
  `,
})
export class MiEmpresaPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly registros = inject(RegistroService);
  readonly empresa = signal<Registro | null>(null);
  readonly error = signal<string | null>(null);

  ngOnInit() {
    const id = this.auth.usuario()?.organismo_id;
    if (!id) return;
    this.registros.get('organismo', id).subscribe({
      next: (e) => this.empresa.set(e),
      error: (e: ApiError) => this.error.set(e.message),
    });
  }
}
