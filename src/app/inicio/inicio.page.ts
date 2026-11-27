import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonSpinner } from '@ionic/angular';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApiError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { Postulacion, Recomendacion } from '../core/models/postulacion';
import { EstadoProyecto, Proyecto } from '../core/models/proyecto';
import { Indicadores } from '../core/models/reporte';
import { EstudianteService } from '../core/services/estudiante.service';
import { ProyectoService } from '../core/services/proyecto.service';
import { RegistroService } from '../core/services/registro.service';
import { ReporteService } from '../core/services/reporte.service';
import { CandadoCarreraComponent } from '../shared/candado-carrera/candado-carrera.component';
import { EstadoBadgeComponent } from '../shared/estado-badge/estado-badge.component';
import { TarjetaProyectoComponent } from '../shared/tarjeta-proyecto/tarjeta-proyecto.component';

interface Kpi {
  etiqueta: string;
  valor: number;
  url?: string;
}

/** Panel de inicio: el contenido cambia según el rol de la sesión. */
@Component({
  selector: 'app-inicio',
  templateUrl: 'inicio.page.html',
  imports: [RouterLink, IonContent, IonButton, IonSpinner, CandadoCarreraComponent, EstadoBadgeComponent, TarjetaProyectoComponent],
})
export class InicioPage {
  readonly auth = inject(AuthService);
  private readonly proyectos = inject(ProyectoService);
  private readonly estudiantes = inject(EstudianteService);
  private readonly reportes = inject(ReporteService);
  private readonly registros = inject(RegistroService);

  readonly rol = computed(() => this.auth.usuario()?.rol);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);
  readonly kpis = signal<Kpi[]>([]);
  readonly recientes = signal<Proyecto[]>([]);
  readonly recomendaciones = signal<Recomendacion[]>([]);
  readonly indicadores = signal<Indicadores | null>(null);
  readonly maximoEstado = computed(() => Math.max(1, ...(this.indicadores()?.por_estado ?? []).map((e) => e.total)));

  readonly recorridoExterno: { estado: EstadoProyecto; etiqueta: string }[] = [
    { estado: 'registrado', etiqueta: 'Registrado' },
    { estado: 'en_revision_vinculacion', etiqueta: 'Revisión de Vinculación' },
    { estado: 'en_validacion_division', etiqueta: 'Validación de División' },
    { estado: 'publicado', etiqueta: 'Publicado' },
    { estado: 'en_revision_academica', etiqueta: 'Revisión académica' },
    { estado: 'aprobado', etiqueta: 'Aprobado' },
    { estado: 'asignado', etiqueta: 'Asignado' },
  ];

  ionViewWillEnter() {
    this.cargar();
  }

  cargar() {
    const usuario = this.auth.usuario();
    if (!usuario) return;
    this.cargando.set(true);
    this.error.set(null);
    const fallo = (e: ApiError) => {
      this.cargando.set(false);
      this.error.set(e.message);
    };

    switch (usuario.rol) {
      case 'alumno': {
        const id = usuario.estudiante_id!;
        forkJoin({
          disponibles: this.proyectos.list(1, { disponibles: true }).pipe(map((p) => p.pagination.total)),
          guardados: this.proyectos.guardados(),
          postulaciones: this.estudiantes.postulaciones(id),
          recomendaciones: this.estudiantes.recomendaciones(id),
        }).subscribe({
          next: (r) => {
            const enRevision = r.postulaciones.filter((p: Postulacion) => p.estado === 'en_revision').length;
            const asignado = r.postulaciones.filter((p: Postulacion) => p.estado === 'aceptada').length;
            this.kpis.set([
              { etiqueta: 'Proyectos disponibles en tu carrera', valor: r.disponibles, url: '/banco' },
              { etiqueta: 'Guardados', valor: r.guardados.length, url: '/guardados' },
              { etiqueta: 'Postulaciones en revisión', valor: enRevision, url: '/mis-postulaciones' },
              { etiqueta: 'Proyecto asignado', valor: asignado, url: '/mis-postulaciones' },
            ]);
            this.recomendaciones.set(r.recomendaciones.slice(0, 3));
            this.cargando.set(false);
          },
          error: fallo,
        });
        break;
      }
      case 'docente':
      case 'empresa':
        this.proyectos.list(1, { per_page: 100 }).subscribe({
          next: (pagina) => {
            const mios = pagina.items;
            const cuenta = (...estados: EstadoProyecto[]) => mios.filter((p) => estados.includes(p.estado)).length;
            this.kpis.set([
              { etiqueta: 'Registrados (borrador)', valor: cuenta('registrado'), url: '/mis-proyectos' },
              { etiqueta: 'En revisión', valor: cuenta('en_revision_vinculacion', 'en_validacion_division', 'en_revision_academica'), url: '/mis-proyectos' },
              { etiqueta: 'Publicados', valor: cuenta('publicado'), url: '/mis-proyectos' },
              { etiqueta: 'Aprobados o asignados', valor: cuenta('aprobado', 'asignado', 'canalizado'), url: '/mis-proyectos' },
            ]);
            this.recientes.set(mios.slice(0, 5));
            this.cargando.set(false);
          },
          error: fallo,
        });
        break;
      default: {
        // Jefatura, Vinculación, División y Administrador: indicadores del periodo.
        const totales =
          usuario.rol === 'admin'
            ? forkJoin({
                docentes: this.registros.list('docente').pipe(map((p) => p.pagination.total)),
                alumnos: this.registros.list('estudiante').pipe(map((p) => p.pagination.total)),
                empresas: this.registros.list('organismo').pipe(map((p) => p.pagination.total)),
              }).pipe(catchError(() => of(null)))
            : of(null);
        forkJoin({ indicadores: this.reportes.indicadores({}), totales }).subscribe({
          next: ({ indicadores, totales: t }) => {
            const porEstado = (clave: EstadoProyecto) => indicadores.por_estado.find((e) => e.clave === clave)?.total ?? 0;
            const pendientes: Record<string, Kpi> = {
              vinculacion: { etiqueta: 'Externos por revisar', valor: porEstado('en_revision_vinculacion'), url: '/revision/vinculacion' },
              division: { etiqueta: 'Por validar', valor: porEstado('en_validacion_division'), url: '/revision/division' },
              jefe_carrera: {
                etiqueta: 'Por revisar en academia',
                valor: porEstado('publicado') + porEstado('en_revision_academica'),
                url: '/revision/academica',
              },
            };
            const lista: Kpi[] = [
              { etiqueta: 'Proyectos', valor: indicadores.total_proyectos },
              { etiqueta: 'Disponibles', valor: indicadores.proyectos_disponibles },
              { etiqueta: 'Postulaciones', valor: indicadores.total_postulaciones },
              { etiqueta: 'Alumnos asignados', valor: indicadores.estudiantes_asignados },
            ];
            if (pendientes[usuario.rol]) lista.unshift(pendientes[usuario.rol]);
            if (t) {
              lista.push(
                { etiqueta: 'Docentes', valor: t.docentes, url: '/registros/docente' },
                { etiqueta: 'Alumnos', valor: t.alumnos, url: '/registros/estudiante' },
                { etiqueta: 'Empresas', valor: t.empresas, url: '/registros/organismo' },
              );
            }
            this.kpis.set(lista);
            this.indicadores.set(indicadores);
            this.cargando.set(false);
          },
          error: fallo,
        });
      }
    }
  }
}
