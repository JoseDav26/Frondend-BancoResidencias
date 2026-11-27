import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonItem,
  IonRadio,
  IonRadioGroup,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { sparklesOutline } from 'ionicons/icons';
import { ApiError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { Catalogos } from '../core/models/catalogo';
import { ProyectoPayload, RevisionAsistente } from '../core/models/proyecto';
import { AsistenteService } from '../core/services/asistente.service';
import { CatalogoService } from '../core/services/catalogo.service';
import { ProyectoService } from '../core/services/proyecto.service';
import { RegistroService } from '../core/services/registro.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { CAMPOS_TEXTO, CampoTexto, crearFormProyecto } from './proyecto-form';

/**
 * Registro y corrección de propuestas. Docente: proyecto interno con área escribible.
 * Empresa: proyecto externo con área de la lista oficial. El tipo, el asesor y la empresa
 * los pone la API a partir de la sesión.
 */
@Component({
  selector: 'app-proyecto-form',
  templateUrl: 'proyecto-form.page.html',
  imports: [
    ReactiveFormsModule,
    FieldErrorComponent,
    IonContent,
    IonItem,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    IonRadioGroup,
    IonRadio,
    IonButton,
    IonIcon,
    IonSpinner,
  ],
})
export class ProyectoFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly proyectos = inject(ProyectoService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly registros = inject(RegistroService);
  private readonly asistente = inject(AsistenteService);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);
  readonly esDocente = computed(() => this.auth.usuario()?.rol === 'docente');
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);
  readonly catalogos = signal<Catalogos | null>(null);
  readonly revision = signal<RevisionAsistente | null>(null);
  readonly sugiriendo = signal<string | null>(null);
  /** Tarjeta de solo lectura: empresa o docente responsable. */
  readonly responsable = signal<{ titulo: string; detalle: string } | null>(null);

  readonly campos = CAMPOS_TEXTO;
  readonly form = crearFormProyecto(this.fb, '');

  private readonly areaEscrita = toSignal(this.form.controls.area.valueChanges, { initialValue: '' });
  /** Docente: áreas oficiales que coinciden con lo que escribe. */
  readonly sugerenciasArea = computed(() => {
    const texto = this.normal(this.areaEscrita());
    const areas = (this.catalogos()?.areas ?? []).filter((a) => a.clave !== 'otra');
    if (texto === '') return areas;
    return areas.filter((a) => this.normal(a.nombre).includes(texto) && this.normal(a.nombre) !== texto);
  });
  readonly esOtraArea = computed(() => !this.esDocente() && this.areaEscrita() === 'otra');

  constructor() {
    addIcons({ sparklesOutline });
  }

  ngOnInit() {
    this.catalogoService.obtener().subscribe({
      next: (c) => {
        this.catalogos.set(c);
        if (!this.esEdicion()) this.form.controls.periodo.setValue(c.periodos_registro[0] ?? '');
      },
      error: (e: ApiError) => this.errorGeneral.set(e.message),
    });
    this.cargarResponsable();

    const id = this.id();
    if (id === undefined) return;
    const numero = Number(id);
    this.cargando.set(true);
    this.proyectos.get(numero).subscribe({
      next: async (p) => {
        if (!p.editable) {
          await this.avisar('Esta propuesta ya avanzó en el flujo y no se puede editar.', 'danger');
          await this.router.navigate(['/proyecto', p.id], { replaceUrl: true });
          return;
        }
        this.form.patchValue({
          periodo: p.periodo,
          titulo: p.titulo,
          clasificacion: p.clasificacion,
          area: this.esDocente() ? p.area_nombre : p.area_conocimiento,
          area_otra: p.area_otra ?? '',
          colaboradores: p.colaboradores ?? '',
          carreras: (p.carreras ?? []).map((c) => c.id),
          num_estudiantes: p.num_estudiantes,
          perfil_requerido: p.perfil_requerido,
          modalidad: p.modalidad,
          ubicacion: p.ubicacion ?? '',
          objetivo: p.objetivo,
          planteamiento: p.planteamiento,
          justificacion: p.justificacion,
          alcances: p.alcances,
          limitaciones: p.limitaciones,
          actividades: p.actividades ?? '',
          resultados_esperados: p.resultados_esperados ?? '',
        });
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  elegirArea(nombre: string) {
    this.form.controls.area.setValue(nombre);
    this.form.controls.area.markAsDirty();
  }

  sugerir(campo: CampoTexto) {
    this.sugiriendo.set(campo);
    this.asistente.sugerir(campo, this.payload()).subscribe({
      next: async (texto) => {
        const control = this.form.controls[campo];
        control.setValue(texto);
        control.markAsDirty();
        this.sugiriendo.set(null);
        await this.avisar('Sugerencia aplicada: ajústela a su proyecto.', 'success');
      },
      error: (e: ApiError) => {
        this.sugiriendo.set(null);
        this.errorGeneral.set(e.message);
      },
    });
  }

  revisar() {
    this.asistente.revisar(this.payload()).subscribe({
      next: (r) => this.revision.set(r),
      error: (e: ApiError) => this.errorGeneral.set(e.message),
    });
  }

  /** Guarda como borrador (Registrado). Con `enviar`, además lo publica o lo manda a Vinculación. */
  guardar(enviar: boolean) {
    this.errorGeneral.set(null);
    if (this.esOtraArea() && this.form.controls.area_otra.value.trim() === '') {
      this.form.controls.area_otra.setErrors({ required: true });
      this.form.controls.area_otra.markAsTouched();
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.errorGeneral.set('Revise los campos marcados en rojo.');
      return;
    }
    const id = this.id();
    const peticion = id === undefined ? this.proyectos.create(this.payload()) : this.proyectos.update(Number(id), this.payload());
    this.guardando.set(true);
    peticion.subscribe({
      next: (p) => {
        if (!enviar) {
          this.terminar(p.id, id === undefined ? `Propuesta guardada con el folio ${p.folio}` : 'Propuesta actualizada');
          return;
        }
        const destino = this.esDocente() ? 'publicado' : 'en_revision_vinculacion';
        this.proyectos.transicion(p.id, { estado: destino }).subscribe({
          next: (movido) => this.terminar(movido.id, `Propuesta ${movido.folio}: ${movido.estado_label}`),
          error: (e: ApiError) => {
            this.guardando.set(false);
            this.errorGeneral.set(`Se guardó, pero no se pudo enviar: ${e.message}`);
          },
        });
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  private async terminar(id: number, mensaje: string) {
    this.guardando.set(false);
    await this.avisar(mensaje, 'success');
    await this.router.navigate(['/proyecto', id], { replaceUrl: true });
  }

  /** Datos listos para la API. El docente manda area_texto; la empresa, la clave de la lista. */
  private payload(): ProyectoPayload {
    const v = this.form.getRawValue();
    const area = this.esDocente()
      ? { area_texto: v.area.trim() }
      : { area_conocimiento: v.area, area_otra: v.area === 'otra' ? v.area_otra.trim() : null };
    return {
      periodo: v.periodo,
      titulo: v.titulo.trim(),
      carreras: v.carreras,
      clasificacion: v.clasificacion,
      colaboradores: v.colaboradores.trim() || null,
      ...area,
      perfil_requerido: v.perfil_requerido.trim(),
      num_estudiantes: Number(v.num_estudiantes),
      modalidad: v.modalidad,
      ubicacion: v.ubicacion.trim() || null,
      objetivo: v.objetivo.trim(),
      planteamiento: v.planteamiento.trim(),
      justificacion: v.justificacion.trim(),
      alcances: v.alcances.trim(),
      limitaciones: v.limitaciones.trim(),
      actividades: v.actividades.trim() || null,
      resultados_esperados: v.resultados_esperados.trim() || null,
    };
  }

  private cargarResponsable() {
    const u = this.auth.usuario();
    if (!u) return;
    if (u.rol === 'empresa' && u.organismo_id) {
      this.registros.get('organismo', u.organismo_id).subscribe({
        next: (o) => this.responsable.set({ titulo: String(o['nombre']), detalle: `${o['contacto']} · ${o['correo']}` }),
      });
    } else {
      const carrera = u.carreras_filtro?.[0]?.nombre ?? '';
      this.responsable.set({ titulo: u.name, detalle: `Docente responsable${carrera ? ' · ' + carrera : ''}` });
    }
  }

  private normal(texto: string): string {
    return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 404 || e.status === 403) {
      this.router.navigate(['/no-encontrado'], { replaceUrl: true });
    } else if (e.status === 422 && e.fieldErrors) {
      // Los errores de la API en area_conocimiento o area_texto se muestran en el campo Área.
      const errores = { ...e.fieldErrors };
      for (const clave of ['area_conocimiento', 'area_texto']) {
        if (errores[clave]) {
          errores['area'] = errores[clave];
          delete errores[clave];
        }
      }
      const sueltos = applyServerErrors(this.form, errores);
      this.errorGeneral.set(sueltos.length > 0 ? sueltos.join(' ') : 'Revise los campos marcados en rojo.');
    } else {
      this.errorGeneral.set(e.message);
    }
  }

  private async avisar(message: string, color: 'success' | 'danger') {
    const toast = await this.toasts.create({ message, color, duration: 3500, position: color === 'danger' ? 'top' : 'bottom' });
    await toast.present();
  }
}
