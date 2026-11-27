import { Component, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonIcon, IonInput, IonItem, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { eyeOffOutline, eyeOutline, logoMicrosoft } from 'ionicons/icons';
import { ApiError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

/** Única pantalla de acceso: Microsoft para todos y, aparte, el acceso del administrador. */
@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrl: 'login.page.scss',
  imports: [ReactiveFormsModule, FieldErrorComponent, IonContent, IonButton, IonIcon, IonItem, IonInput, IonSpinner],
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  /** ?expirada=1 cuando la sesión venció. */
  readonly expirada = input<string>();
  readonly verAdmin = signal(false);
  readonly verClave = signal(false);
  readonly entrando = signal(false);
  readonly error = signal<string | null>(null);
  readonly logoVisible = signal(true);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  constructor() {
    addIcons({ logoMicrosoft, eyeOutline, eyeOffOutline });
  }

  entrarConMicrosoft() {
    // Navegación completa: la API redirige a Microsoft y Microsoft regresa a /auth/microsoft.
    window.location.href = this.auth.urlMicrosoft();
  }

  entrarComoAdministrador() {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.entrando.set(true);
    this.auth.login(email.trim(), password).subscribe({
      next: () => {
        this.entrando.set(false);
        this.router.navigateByUrl(this.auth.inicio(), { replaceUrl: true });
      },
      error: (e: ApiError) => {
        this.entrando.set(false);
        this.error.set(e.message);
      },
    });
  }
}
