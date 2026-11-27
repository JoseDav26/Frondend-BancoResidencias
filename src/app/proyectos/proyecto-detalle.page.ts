import { DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  AlertController,
  IonButton,
  IonCheckbox,
  IonContent,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { attachOutline, bookmark, bookmarkOutline, documentTextOutline, qrCodeOutline, trash } from 'ionicons/icons';
import { ApiError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { hoyIso } from '../core/forms/validators';
import { Catalogos } from '../core/models/catalogo';
import { Postulacion } from '../core/models/postulacion';
import { ACCIONES, Documento, EstadoProyecto, Proyecto } from '../core/models/proyecto';
import { CatalogoService } from '../core/services/catalogo.service';
import { DescargaService } from '../core/services/descarga.service';
import { ProyectoService } from '../core/services/proyecto.service';
import { EstadoBadgeComponent } from '../shared/estado-badge/estado-badge.component';
import { CAMPOS_TEXTO } from './proyecto-form';

interface DatosAlerta {
  observaciones?: string;
  fecha_reunion?: string;
}

/** Estados que decide la jefatura en reunión de academia: piden la fecha de la reunión. */
const DE_ACADEMIA: EstadoProyecto[] = ['en_revision_academica', 'aprobado'];

@Component({
  selector: 'app-proyecto-detalle',
  templateUrl: 'proyecto-detalle.page.html',
  imports: [
    DatePipe,
    RouterLink,
    EstadoBadgeComponent,
    IonContent,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonCheckbox,
    IonSelect,
    IonSelectOption,
    IonInput,
    IonTextarea,
    IonSpinner,
  ],
})
export class ProyectoDetallePage implements OnInit {
  private readonly proyectos = inject(ProyectoService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly descargas = inject(DescargaService);
  readonly auth = inject(AuthService);
  private readonly alertas = inject(AlertController);
  private readonly toasts = inject(ToastController);
  private readonly router = inject(Router);

  readonly id = input.required<string>();
  /** Desde Asignación sugerida: ids de postulaciones separados por coma. */
  readonly sugeridos = input<string>();

  readonly campos = CAMPOS_TEXTO;
  readonly proyecto = signal<Proyecto | null>(null);
  readonly postulaciones = signal<Postulacion[]>([]);
  readonly catalogos = signal<Catalogos | null>(null);
  readonly cargando = signal(false);
  readonly procesando = signal(false);

  readonly rol = computed(() => this.auth.usuario()?.rol);
  readonly esAlumno = computed(() => this.rol() === 'alumno');
  readonly vePostulantes = computed(() => !this.esAlumno());

  // Asignación (reunión de academia).
  readonly seleccion = signal<number[]>([]);
  readonly asesor = signal<number | null>(null);
  readonly fechaReunion = signal(hoyIso());
  readonly observacionesAsignacion = signal('');
  readonly docentes = computed(() => {
    const p = this.proyecto();
    return (this.catalogos()?.docentes ?? []).filter((d) => !p || d.departamento_id === p.departamento_id);
  });

  constructor() {
    addIcons({ attachOutline, bookmark, bookmarkOutline, documentTextOutline, qrCodeOutline, trash });
  }

  ngOnInit() {
    this.catalogoService.obtener().subscribe({ next: (c) => this.catalogos.set(c) });
  }

  ionViewWillEnter() {
    this.cargar();
  }

  cargar() {
    const numero = Number(this.id());
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }
    this.cargando.set(this.proyecto() === null);
    this.proyectos.get(numero).subscribe({
      next: (proyecto) => {
        this.proyecto.set(proyecto);
        this.asesor.set(proyecto.docente_asesor_id);
        this.cargando.set(false);
        if (this.vePostulantes()) this.cargarPostulantes(numero);
      },
      error: (e: ApiError) => {
        this.cargando.set(false);
        if (e.status === 404 || e.status === 403) {
          this.irANoEncontrado();
        } else {
          this.avisar(e.message, 'danger');
        }
      },
    });
  }

  private cargarPostulantes(id: number) {
    this.proyectos.postulaciones(id).subscribe({
      next: (lista) => {
        this.postulaciones.set(lista);
        const sugeridos = (this.sugeridos() ?? '').split(',').map(Number).filter((n) => n > 0);
        this.seleccion.set(sugeridos.length > 0 ? sugeridos : lista.filter((p) => p.estado === 'aceptada').map((p) => p.id));
      },
      error: () => this.postulaciones.set([]),
    });
  }

  /** Rechazar o devolver: exige observaciones. */
  esNegativa(destino: EstadoProyecto): boolean {
    const actual = this.proyecto()?.estado;
    return destino === 'rechazado' || destino === 'registrado' || (destino === 'publicado' && actual === 'en_revision_academica');
  }

  etiquetaAccion(destino: EstadoProyecto): string {
    const actual = this.proyecto()?.estado;
    if (destino === 'publicado' && actual === 'en_revision_academica') return 'Devolver al banco';
    if (destino === 'publicado' && actual === 'en_validacion_division') return 'Validar y publicar';
    return ACCIONES[destino];
  }

  async confirmarTransicion(destino: EstadoProyecto) {
    const pideFecha = DE_ACADEMIA.includes(destino);
    const obligatoria = destino === 'rechazado' || destino === 'registrado';
    const alerta = await this.alertas.create({
      header: this.etiquetaAccion(destino),
      message: 'Se guardará en el historial y se notificará a los interesados.',
      inputs: [
        ...(pideFecha ? [{ name: 'fecha_reunion', type: 'date' as const, value: hoyIso(), label: 'Fecha de la reunión de academia' }] : []),
        { name: 'observaciones', type: 'textarea' as const, placeholder: obligatoria ? 'Observaciones (obligatorias)' : 'Observaciones (opcional)' },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Confirmar', handler: (datos: DatosAlerta) => this.transicionar(destino, datos) },
      ],
    });
    await alerta.present();
  }

  private transicionar(destino: EstadoProyecto, datos: DatosAlerta) {
    const proyecto = this.proyecto();
    if (!proyecto) return;
    this.procesando.set(true);
    this.proyectos
      .transicion(proyecto.id, {
        estado: destino,
        observaciones: (datos.observaciones ?? '').trim() || null,
        fecha_reunion: datos.fecha_reunion || null,
      })
      .subscribe({
        next: (p) => {
          this.procesando.set(false);
          this.avisar(`El proyecto pasó a: ${p.estado_label}`, 'success');
          this.cargar();
        },
        error: (e: ApiError) => {
          this.procesando.set(false);
          this.avisar(e.texto, 'danger');
        },
      });
  }

  estaElegida(postulacionId: number): boolean {
    return this.seleccion().includes(postulacionId);
  }

  alternar(postulacionId: number, marcado: boolean) {
    const otras = this.seleccion().filter((id) => id !== postulacionId);
    this.seleccion.set(marcado ? [...otras, postulacionId] : otras);
  }

  asignar() {
    const proyecto = this.proyecto();
    const asesor = this.asesor();
    if (!proyecto) return;
    if (asesor === null || this.seleccion().length === 0) {
      this.avisar('Elija al docente asesor y al menos un alumno.', 'danger');
      return;
    }
    if (this.seleccion().length > proyecto.num_estudiantes) {
      this.avisar(`El proyecto solicita como máximo ${proyecto.num_estudiantes} alumnos.`, 'danger');
      return;
    }
    this.procesando.set(true);
    this.proyectos
      .asignacion(proyecto.id, {
        docente_asesor_id: asesor,
        postulaciones: this.seleccion(),
        fecha_reunion: this.fechaReunion() || null,
        observaciones: this.observacionesAsignacion().trim() || null,
      })
      .subscribe({
        next: () => {
          this.procesando.set(false);
          this.avisar('Asignación registrada. Se notificó a los alumnos y al asesor.', 'success');
          this.router.navigate(['/proyecto', proyecto.id], { replaceUrl: true });
          this.cargar();
        },
        error: (e: ApiError) => {
          this.procesando.set(false);
          this.avisar(e.texto, 'danger');
        },
      });
  }

  async postularme() {
    const proyecto = this.proyecto();
    if (!proyecto) return;
    const alerta = await this.alertas.create({
      header: 'Postularme',
      message: proyecto.titulo,
      inputs: [{ name: 'motivacion', type: 'textarea', placeholder: '¿Por qué te interesa este proyecto? (opcional)', attributes: { maxlength: 1000 } }],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Enviar postulación',
          handler: (datos: { motivacion?: string }) => {
            this.proyectos.postular(proyecto.id, (datos.motivacion ?? '').trim() || null).subscribe({
              next: (p) => this.avisar(`Postulación enviada. Afinidad: ${p.afinidad} %`, 'success'),
              error: (e: ApiError) => this.avisar(e.texto, 'danger'),
            });
          },
        },
      ],
    });
    await alerta.present();
  }

  alternarGuardado() {
    const p = this.proyecto();
    if (!p) return;
    const peticion = p.guardado ? this.proyectos.quitarGuardado(p.id) : this.proyectos.guardar(p.id);
    peticion.subscribe({
      next: () => this.proyecto.set({ ...p, guardado: !p.guardado }),
      error: (e: ApiError) => this.avisar(e.message, 'danger'),
    });
  }

  async eliminar() {
    const p = this.proyecto();
    if (!p) return;
    const alerta = await this.alertas.create({
      header: 'Eliminar propuesta',
      message: `¿Eliminar «${p.titulo}»? Esta acción no se puede deshacer.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () =>
            this.proyectos.remove(p.id).subscribe({
              next: () => this.router.navigateByUrl('/mis-proyectos', { replaceUrl: true }),
              error: (e: ApiError) => this.avisar(e.message, 'danger'),
            }),
        },
      ],
    });
    await alerta.present();
  }

  descargarPdf() {
    const p = this.proyecto();
    if (!p) return;
    this.descargas.descargar(this.proyectos.pdfUrl(p.id), `${p.folio ?? 'proyecto'}.pdf`).subscribe({
      error: (e: ApiError) => this.avisar(e.message, 'danger'),
    });
  }

  abrirVerificacion() {
    const p = this.proyecto();
    if (p) this.router.navigateByUrl(new URL(p.url_verificacion).pathname);
  }

  descargarDocumento(doc: Documento) {
    this.descargas.descargar(doc.url, doc.nombre_original).subscribe({ error: (e: ApiError) => this.avisar(e.message, 'danger') });
  }

  adjuntar(evento: Event) {
    const campo = evento.target as HTMLInputElement;
    const archivo = campo.files?.[0];
    const proyecto = this.proyecto();
    campo.value = '';
    if (!archivo || !proyecto) return;
    this.proyectos.adjuntar(proyecto.id, archivo).subscribe({
      next: () => {
        this.avisar('Documento adjuntado', 'success');
        this.cargar();
      },
      error: (e: ApiError) => this.avisar(e.texto, 'danger'),
    });
  }

  eliminarDocumento(doc: Documento, evento: Event) {
    evento.stopPropagation();
    this.proyectos.eliminarDocumento(doc.id).subscribe({
      next: () => this.cargar(),
      error: (e: ApiError) => this.avisar(e.message, 'danger'),
    });
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { replaceUrl: true });
  }

  private async avisar(message: string, color: 'success' | 'danger') {
    const toast = await this.toasts.create({ message, color, duration: 4000, position: color === 'danger' ? 'top' : 'bottom' });
    await toast.present();
  }
}
