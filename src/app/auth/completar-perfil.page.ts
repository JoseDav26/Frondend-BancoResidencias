import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { IonButton, IonContent, IonInput, IonItem, IonSelect, IonSelectOption } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { textoRequerido } from '../core/forms/validators';
import { Catalogos } from '../core/models/catalogo';
import { CatalogoService } from '../core/services/catalogo.service';
import { ChipsInputComponent } from '../shared/chips-input/chips-input.component';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';

/** Primer ingreso del alumno: crea su ficha académica. */
@Component({
  selector: 'app-completar-perfil',
  templateUrl: 'completar-perfil.page.html',
  imports: [ReactiveFormsModule, FieldErrorComponent, ChipsInputComponent, IonContent, IonItem, IonInput, IonSelect, IonSelectOption, IonButton],
})
export class CompletarPerfilPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly catalogos = signal<Catalogos | null>(null);
  readonly guardando = signal(false);
  readonly error = signal<string | null>(null);
  readonly semestres = Array.from({ length: 14 }, (_, i) => i + 1);
  /** El número de control sale del correo L########@salinacruz.tecnm.mx. */
  readonly numeroControl = computed(() => /^l(\d+)@/i.exec(this.auth.usuario()?.email ?? '')?.[1] ?? '');

  readonly form = this.fb.nonNullable.group({
    nombre: [this.auth.usuario()?.name ?? '', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]],
    carrera_id: this.fb.control<number | null>(null, Validators.required),
    semestre: this.fb.control<number | null>(null, Validators.required),
    telefono: ['', Validators.maxLength(20)],
    conocimientos: [''],
    intereses: [''],
  });

  ngOnInit() {
    this.catalogoService.obtener().subscribe({ next: (c) => this.catalogos.set(c), error: (e: ApiError) => this.error.set(e.message) });
  }

  guardar() {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.guardando.set(true);
    this.auth
      .completarPerfil({
        nombre: v.nombre.trim(),
        carrera_id: Number(v.carrera_id),
        semestre: Number(v.semestre),
        telefono: v.telefono.trim() || null,
        conocimientos: v.conocimientos || null,
        intereses: v.intereses || null,
      })
      .subscribe({
        next: () => this.router.navigateByUrl(this.auth.inicio(), { replaceUrl: true }),
        error: (e: ApiError) => {
          this.guardando.set(false);
          const sueltos = e.fieldErrors ? applyServerErrors(this.form, e.fieldErrors) : [e.message];
          this.error.set(sueltos.join(' ') || null);
        },
      });
  }
}
