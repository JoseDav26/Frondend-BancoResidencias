import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonInput, IonItem, IonSegment, IonSegmentButton, IonLabel, IonSelect, IonSelectOption, IonSpinner } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { Pagination } from '../core/api/api.models';
import { AuthService } from '../core/auth/auth.service';
import { Catalogos } from '../core/models/catalogo';
import { EstadoProyecto, Proyecto } from '../core/models/proyecto';
import { CatalogoService } from '../core/services/catalogo.service';
import { ProyectoService } from '../core/services/proyecto.service';
import { CandadoCarreraComponent } from '../shared/candado-carrera/candado-carrera.component';
import { EstadoBadgeComponent } from '../shared/estado-badge/estado-badge.component';

/**
 * Tabla de proyectos que se reutiliza en «Mis proyectos» y en las bandejas de revisión.
 * La ruta le pasa el título y los estados que muestra (data de app.routes.ts).
 */
@Component({
  selector: 'app-proyectos-lista',
  templateUrl: 'proyectos-lista.page.html',
  imports: [RouterLink, FormsModule, IonContent, IonItem, IonInput, IonSelect, IonSelectOption, IonSegment, IonSegmentButton, IonLabel, IonButton, IonSpinner, EstadoBadgeComponent, CandadoCarreraComponent],
})
export class ProyectosListaPage implements OnInit {
  private readonly proyectos = inject(ProyectoService);
  private readonly catalogoService = inject(CatalogoService);
  readonly auth = inject(AuthService);

  // Llegan por la propiedad data de la ruta.
  readonly titulo = input('Proyectos');
  readonly estados = input<EstadoProyecto[]>([]);
  readonly mios = input(false);

  readonly catalogos = signal<Catalogos | null>(null);
  readonly estadoActivo = signal<string>('');
  readonly q = signal('');
  readonly periodo = signal<string | null>(null);
  readonly items = signal<Proyecto[]>([]);
  readonly pagination = signal<Pagination | null>(null);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly conCandado = computed(() => this.auth.usuario()?.rol === 'jefe_carrera');
  readonly nombreEstado = (clave: string) => this.catalogos()?.estados.find((e) => e.clave === clave)?.nombre ?? clave;

  ngOnInit() {
    this.estadoActivo.set(this.estados()[0] ?? '');
    this.catalogoService.obtener().subscribe({ next: (c) => this.catalogos.set(c) });
  }

  ionViewWillEnter() {
    this.cargar(1);
  }

  cambiarEstado(valor: string) {
    this.estadoActivo.set(valor);
    this.cargar(1);
  }

  cargar(pagina: number) {
    this.cargando.set(true);
    this.error.set(null);
    this.proyectos.list(pagina, { estado: this.estadoActivo(), q: this.q(), periodo: this.periodo() }).subscribe({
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
}
