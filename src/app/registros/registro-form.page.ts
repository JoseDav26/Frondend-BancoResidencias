import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonInput,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonToggle,
  ToastController,
} from '@ionic/angular';
import { startWith } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { Catalogos } from '../core/models/catalogo';
import { CatalogoService } from '../core/services/catalogo.service';
import { RegistroService, TipoRegistro } from '../core/services/registro.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { opcionesDe } from './opciones';
import { CampoRegistro, REGISTROS, ValorCampo, crearFormRegistro, esTipoRegistro } from './registro-config';

@Component({
  selector: 'app-registro-form',
  templateUrl: 'registro-form.page.html',
  imports: [ReactiveFormsModule, FieldErrorComponent, IonContent, IonItem, IonInput, IonTextarea, IonSelect, IonSelectOption, IonToggle, IonButton, IonSpinner],
})
export class RegistroFormPage implements OnInit {
  private readonly registros = inject(RegistroService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  readonly tipo = input.required<string>();
  readonly id = input<string>();
  readonly tipoValido = computed<TipoRegistro | null>(() => (esTipoRegistro(this.tipo()) ? (this.tipo() as TipoRegistro) : null));
  readonly config = computed(() => (this.tipoValido() ? REGISTROS[this.tipoValido()!] : null));
  readonly esEdicion = computed(() => this.id() !== undefined);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);
  readonly catalogos = signal<Catalogos | null>(null);
  readonly valores = signal<Record<string, ValorCampo>>({});
  form = crearFormRegistro([]);

  ngOnInit() {
    const config = this.config();
    if (!config) {
      this.router.navigate(['/no-encontrado'], { replaceUrl: true });
      return;
    }
    this.form = crearFormRegistro(config.campos);
    // Para mostrar u ocultar campos según el valor de otro (por ejemplo, el rol).
    this.form.valueChanges.pipe(startWith(this.form.getRawValue())).subscribe(() => this.valores.set(this.form.getRawValue()));
    this.catalogoService.obtener().subscribe({ next: (c) => this.catalogos.set(c), error: (e: ApiError) => this.errorGeneral.set(e.message) });

    const id = this.id();
    if (id === undefined) return;
    this.cargando.set(true);
    this.registros.get(this.tipoValido()!, Number(id)).subscribe({
      next: (registro) => {
        for (const campo of config.campos) {
          if (campo.tipo === 'password') continue;
          const valor = registro[campo.nombre];
          const inicial: ValorCampo = Array.isArray(valor)
            ? (valor as number[])
            : typeof valor === 'string' || typeof valor === 'number' || typeof valor === 'boolean'
              ? valor
              : campo.tipo === 'multiselect'
                ? []
                : null;
          this.form.controls[campo.nombre].setValue(inicial);
        }
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  visible(campo: CampoRegistro): boolean {
    if (campo.soloAlta && this.esEdicion()) return false;
    if (!campo.visibleSi) return true;
    return campo.visibleSi.valores.includes(this.valores()[campo.visibleSi.campo] ?? null);
  }

  tipoInput(campo: CampoRegistro): 'text' | 'email' | 'tel' | 'password' {
    return campo.tipo === 'email' || campo.tipo === 'tel' || campo.tipo === 'password' ? campo.tipo : 'text';
  }

  opciones(campo: CampoRegistro) {
    return opcionesDe(this.catalogos(), campo.opciones);
  }

  guardar() {
    const tipo = this.tipoValido();
    const config = this.config();
    if (!tipo || !config) return;
    this.errorGeneral.set(null);
    // Los campos ocultos no se validan ni se envían.
    const visibles = config.campos.filter((c) => this.visible(c));
    if (visibles.some((c) => this.form.controls[c.nombre].invalid)) {
      visibles.forEach((c) => this.form.controls[c.nombre].markAsTouched());
      return;
    }
    const crudo = this.form.getRawValue();
    const payload: Record<string, ValorCampo> = {};
    for (const campo of visibles) {
      let valor = crudo[campo.nombre] ?? null;
      if (typeof valor === 'string') valor = valor.trim() === '' ? null : valor.trim();
      if (campo.tipo === 'password' && valor === null) continue;
      payload[campo.nombre] = valor;
    }
    const id = this.id();
    const peticion = id === undefined ? this.registros.create(tipo, payload) : this.registros.update(tipo, Number(id), payload);
    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        this.catalogoService.recargar();
        const toast = await this.toasts.create({ message: 'Registro guardado', color: 'success', duration: 2500 });
        await toast.present();
        await this.router.navigate(['/registros', tipo]);
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 404) {
      this.router.navigate(['/no-encontrado'], { replaceUrl: true });
    } else if (e.status === 422 && e.fieldErrors) {
      const sueltos = applyServerErrors(this.form, e.fieldErrors);
      this.errorGeneral.set(sueltos.length > 0 ? sueltos.join(' ') : null);
    } else {
      this.errorGeneral.set(e.message);
    }
  }
}
