import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonButton, IonContent, IonInput, IonItem, IonSelect, IonSelectOption, ToastController } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { ChipsInputComponent } from '../shared/chips-input/chips-input.component';
import { CandadoCarreraComponent } from '../shared/candado-carrera/candado-carrera.component';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

/**
 * Datos de la cuenta. El alumno edita su perfil académico (no su carrera ni su número de control).
 * El resto del personal solo consulta: sus datos los administra el administrador o Vinculación.
 */
@Component({
  selector: 'app-mi-cuenta',
  imports: [ReactiveFormsModule, IonContent, IonItem, IonInput, IonSelect, IonSelectOption, IonButton, ChipsInputComponent, CandadoCarreraComponent, FieldErrorComponent],
  template: `
    <ion-content>
      <div class="app-container" style="max-width: 760px">
        <p class="app-migas">Mi cuenta</p>
        <h1 class="app-page-title">Mi cuenta</h1>
        @if (auth.usuario(); as u) {
          <div class="app-card">
            <dl class="app-datos">
              <dt>Nombre</dt><dd>{{ u.name }}</dd>
              <dt>Correo</dt><dd>{{ u.email }}</dd>
              <dt>Rol</dt><dd>{{ u.rol_label }}</dd>
              <dt>Cuenta Microsoft</dt><dd>{{ u.microsoft_vinculado ? 'Vinculada' : 'Sin vincular' }}</dd>
              @if (u.estudiante; as e) {
                <dt>Número de control</dt><dd>{{ e.numero_control }}</dd>
              }
            </dl>
            @if ((u.carreras_filtro ?? []).length > 0) {
              <app-candado-carrera />
            }
          </div>

          @if (esAlumno()) {
            <form class="app-card app-seccion" [formGroup]="form" (ngSubmit)="guardar()" novalidate>
              <h2>Perfil académico</h2>
              <p class="app-ayuda">Con estos datos se calculan tus recomendaciones.</p>
              <ion-item class="app-field" lines="none">
                <ion-select label="Semestre" labelPlacement="stacked" fill="outline" formControlName="semestre">
                  @for (s of semestres; track s) {
                    <ion-select-option [value]="s">{{ s }}.º semestre</ion-select-option>
                  }
                </ion-select>
              </ion-item>
              <ion-item class="app-field" lines="none">
                <ion-input label="Teléfono" labelPlacement="stacked" fill="outline" type="tel" formControlName="telefono"></ion-input>
              </ion-item>
              <app-field-error [control]="form.controls.telefono" />
              <app-chips-input formControlName="conocimientos" etiqueta="Conocimientos" ayuda="Ejemplo: Python, redes, AutoCAD" />
              <app-chips-input formControlName="intereses" etiqueta="Intereses" ayuda="Ejemplo: energía, logística" />
              @if (errorGeneral(); as mensaje) {
                <p class="app-form-error">{{ mensaje }}</p>
              }
              <ion-button type="submit" expand="block" class="ion-margin-top" [disabled]="guardando()">{{ guardando() ? 'Guardando…' : 'Guardar cambios' }}</ion-button>
            </form>
          } @else {
            <p class="app-aviso app-seccion">Para cambiar tus datos o tus carreras, comunícate con el administrador del sistema.</p>
          }
        }
      </div>
    </ion-content>
  `,
})
export class MiCuentaPage implements OnInit {
  readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly toasts = inject(ToastController);
  readonly esAlumno = computed(() => this.auth.usuario()?.rol === 'alumno');
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);
  readonly semestres = Array.from({ length: 14 }, (_, i) => i + 1);

  readonly form = this.fb.group({
    semestre: this.fb.control<number | null>(null, Validators.required),
    telefono: this.fb.control<string | null>(null, Validators.maxLength(20)),
    conocimientos: this.fb.control<string | null>(null),
    intereses: this.fb.control<string | null>(null),
  });

  ngOnInit() {
    const e = this.auth.usuario()?.estudiante;
    if (e) this.form.patchValue({ semestre: e.semestre, telefono: e.telefono, conocimientos: e.conocimientos, intereses: e.intereses });
  }

  guardar() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.guardando.set(true);
    this.errorGeneral.set(null);
    this.auth
      .actualizarPerfil({ semestre: v.semestre ?? undefined, telefono: v.telefono?.trim() || null, conocimientos: v.conocimientos || null, intereses: v.intereses || null })
      .subscribe({
        next: async () => {
          this.guardando.set(false);
          (await this.toasts.create({ message: 'Perfil actualizado', color: 'success', duration: 2500 })).present();
        },
        error: (e: ApiError) => {
          this.guardando.set(false);
          if (e.status === 422 && e.fieldErrors) {
            const sueltos = applyServerErrors(this.form, e.fieldErrors);
            this.errorGeneral.set(sueltos.length ? sueltos.join(' ') : null);
          } else {
            this.errorGeneral.set(e.message);
          }
        },
      });
  }
}
