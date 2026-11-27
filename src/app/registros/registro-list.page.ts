import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AlertController, IonButton, IonContent, IonInput, IonSelect, IonSelectOption, IonSpinner, ToastController } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { Pagination } from '../core/api/api.models';
import { AuthService } from '../core/auth/auth.service';
import { Catalogos } from '../core/models/catalogo';
import { CatalogoService } from '../core/services/catalogo.service';
import { Registro, RegistroService, TipoRegistro } from '../core/services/registro.service';
import { CandadoCarreraComponent } from '../shared/candado-carrera/candado-carrera.component';
import { opcionesDe } from './opciones';
import { FiltroRegistro, REGISTROS, esTipoRegistro } from './registro-config';

@Component({
  selector: 'app-registro-list',
  templateUrl: 'registro-list.page.html',
  imports: [RouterLink, IonContent, IonButton, IonInput, IonSelect, IonSelectOption, IonSpinner, CandadoCarreraComponent],
})
export class RegistroListPage {
  private readonly registros = inject(RegistroService);
  private readonly catalogoService = inject(CatalogoService);
  readonly auth = inject(AuthService);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);
  private readonly router = inject(Router);

  readonly tipo = input.required<string>();
  readonly tipoValido = computed<TipoRegistro | null>(() => (esTipoRegistro(this.tipo()) ? (this.tipo() as TipoRegistro) : null));
  readonly config = computed(() => (this.tipoValido() ? REGISTROS[this.tipoValido()!] : null));
  /** La jefatura solo consulta alumnos de sus carreras; editar es del administrador. */
  readonly puedeEditar = computed(() => (this.tipoValido() === 'organismo' ? this.auth.tieneRol('vinculacion') : this.auth.tieneRol()));
  readonly conCandado = computed(() => this.auth.usuario()?.rol === 'jefe_carrera');

  readonly catalogos = signal<Catalogos | null>(null);
  readonly items = signal<Registro[]>([]);
  readonly pagination = signal<Pagination | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly filtros = signal<Record<string, string | number | null>>({});

  ionViewWillEnter() {
    if (!this.config()) {
      this.router.navigate(['/no-encontrado'], { replaceUrl: true });
      return;
    }
    this.catalogoService.obtener().subscribe({ next: (c) => this.catalogos.set(c) });
    this.cargar(1);
  }

  opcionesFiltro(f: FiltroRegistro) {
    if (f.opciones === 'activo') {
      return [
        { valor: 1, texto: 'Activas' },
        { valor: 0, texto: 'Inactivas' },
      ];
    }
    return opcionesDe(this.catalogos(), f.opciones);
  }

  fijar(campo: string, valor: string | number | null | undefined) {
    this.filtros.update((f) => ({ ...f, [campo]: valor ?? null }));
    this.cargar(1);
  }

  /** Texto de una celda: booleanos como estado, vacíos como guion. */
  celda(r: Registro, campo: string): string {
    const valor = r[campo];
    if (campo === 'activo' || campo === 'validado') return valor ? 'Activa' : 'Inactiva';
    if (valor === null || valor === undefined || valor === '') return '—';
    return String(valor);
  }

  cargar(pagina: number) {
    const tipo = this.tipoValido();
    if (!tipo) return;
    this.cargando.set(true);
    this.error.set(null);
    this.registros.list(tipo, pagina, this.filtros()).subscribe({
      next: (page) => {
        this.items.set(page.items);
        this.pagination.set(page.pagination);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  async confirmarBaja(r: Registro, evento: Event) {
    evento.stopPropagation();
    const tipo = this.tipoValido();
    if (!tipo) return;
    const nombre = String(r['nombre'] ?? r['name'] ?? '');
    const alerta = await this.alertas.create({
      header: tipo === 'usuario' ? 'Desactivar cuenta' : 'Eliminar registro',
      message: tipo === 'usuario' ? `¿Desactivar la cuenta de ${nombre}? Se cerrarán sus sesiones.` : `¿Eliminar a ${nombre}?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: tipo === 'usuario' ? 'Desactivar' : 'Eliminar',
          role: 'destructive',
          handler: () =>
            this.registros.remove(tipo, r.id).subscribe({
              next: async (mensaje) => {
                this.catalogoService.recargar();
                (await this.toasts.create({ message: mensaje, color: 'success', duration: 2500 })).present();
                this.cargar(this.pagination()?.current_page ?? 1);
              },
              error: async (e: ApiError) => (await this.toasts.create({ message: e.message, color: 'danger', duration: 4000, position: 'top' })).present(),
            }),
        },
      ],
    });
    await alerta.present();
  }
}
