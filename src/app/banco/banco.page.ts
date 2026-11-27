import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonInput, IonItem, IonSelect, IonSelectOption, IonSpinner, ToastController } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { Pagination } from '../core/api/api.models';
import { Filtros } from '../core/api/read-only-api.service';
import { AuthService } from '../core/auth/auth.service';
import { Catalogos } from '../core/models/catalogo';
import { Proyecto } from '../core/models/proyecto';
import { CatalogoService } from '../core/services/catalogo.service';
import { ProyectoService } from '../core/services/proyecto.service';
import { CandadoCarreraComponent } from '../shared/candado-carrera/candado-carrera.component';
import { TarjetaProyectoComponent } from '../shared/tarjeta-proyecto/tarjeta-proyecto.component';

type ClaveFiltro = 'q' | 'periodo' | 'estado' | 'tipo' | 'departamento_id' | 'carrera_id' | 'organismo_id' | 'area' | 'modalidad' | 'perfil';

/**
 * Banco de proyectos. Para alumno, docente y jefatura la API ya filtra por su carrera
 * (chip con candado); el filtro de carrera libre solo aparece para Administrador, Vinculación y División.
 */
@Component({
  selector: 'app-banco',
  templateUrl: 'banco.page.html',
  imports: [FormsModule, IonContent, IonItem, IonInput, IonSelect, IonSelectOption, IonButton, IonSpinner, CandadoCarreraComponent, TarjetaProyectoComponent],
})
export class BancoPage {
  private readonly proyectos = inject(ProyectoService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly auth = inject(AuthService);
  private readonly toasts = inject(ToastController);

  readonly catalogos = signal<Catalogos | null>(null);
  readonly items = signal<Proyecto[]>([]);
  readonly pagination = signal<Pagination | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly filtros = signal<Partial<Record<ClaveFiltro, string | number | null>>>({});

  private readonly rol = computed(() => this.auth.usuario()?.rol);
  readonly esAlumno = computed(() => this.rol() === 'alumno');
  /** Con candado: la carrera la decide el servidor. */
  readonly conCandado = computed(() => ['alumno', 'docente', 'jefe_carrera'].includes(this.rol() ?? ''));
  readonly veTodo = computed(() => ['admin', 'vinculacion', 'division'].includes(this.rol() ?? ''));
  readonly hayFiltros = computed(() => Object.values(this.filtros()).some((v) => v !== null && v !== undefined && v !== ''));

  private pagina = 1;

  ionViewWillEnter() {
    this.catalogoService.obtener().subscribe({ next: (c) => this.catalogos.set(c) });
    this.cargar(this.pagina);
  }

  fijar(clave: ClaveFiltro, valor: string | number | null | undefined) {
    this.filtros.update((f) => ({ ...f, [clave]: valor ?? null }));
    this.cargar(1);
  }

  /** Limpia los filtros elegidos; el candado de carrera no se toca porque lo aplica la API. */
  limpiar() {
    this.filtros.set({});
    this.cargar(1);
  }

  cargar(pagina: number) {
    this.cargando.set(true);
    this.error.set(null);
    // El alumno y el docente solo ven en el banco los proyectos abiertos.
    const consulta: Filtros = { ...this.filtros(), disponibles: this.esAlumno() || this.rol() === 'docente' };
    this.proyectos.list(pagina, consulta).subscribe({
      next: (page) => {
        this.pagina = page.pagination.current_page;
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

  alternarGuardado(p: Proyecto) {
    const peticion = p.guardado ? this.proyectos.quitarGuardado(p.id) : this.proyectos.guardar(p.id);
    peticion.subscribe({
      next: () => this.items.update((lista) => lista.map((x) => (x.id === p.id ? { ...x, guardado: !p.guardado } : x))),
      error: async (e: ApiError) => (await this.toasts.create({ message: e.message, color: 'danger', duration: 3000, position: 'top' })).present(),
    });
  }
}
