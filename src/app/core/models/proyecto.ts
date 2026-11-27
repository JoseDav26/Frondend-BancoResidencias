export type TipoProyecto = 'interno' | 'externo';

export type EstadoProyecto =
  | 'registrado'
  | 'en_revision_vinculacion'
  | 'en_validacion_division'
  | 'publicado'
  | 'en_revision_academica'
  | 'aprobado'
  | 'asignado'
  | 'canalizado'
  | 'rechazado';

/** Texto del botón que lleva el proyecto a cada estado. */
export const ACCIONES: Record<EstadoProyecto, string> = {
  registrado: 'Devolver con observaciones',
  en_revision_vinculacion: 'Enviar a Vinculación',
  en_validacion_division: 'Enviar a División',
  publicado: 'Publicar en el banco',
  en_revision_academica: 'Iniciar revisión en academia',
  aprobado: 'Aprobar',
  asignado: 'Asignar',
  canalizado: 'Canalizar a Vinculación',
  rechazado: 'Rechazar',
};

export interface CarreraCorta {
  id: number;
  clave: string;
  nombre: string;
}

export interface Historial {
  id: number;
  estado_anterior: EstadoProyecto | null;
  estado_nuevo: EstadoProyecto;
  estado_label: string;
  responsable: string;
  observaciones: string | null;
  fecha_reunion: string | null;
  created_at: string;
}

export interface Documento {
  id: number;
  nombre_original: string;
  tamano: number;
  url: string;
  created_at: string;
}

export interface Proyecto {
  id: number;
  folio: string | null;
  periodo: string;
  tipo: TipoProyecto;
  estado: EstadoProyecto;
  estado_label: string;
  titulo: string;
  departamento_id: number;
  departamento?: string;
  /** Carrera principal (la primera elegida). */
  carrera_id: number;
  carrera?: string;
  /** Todas las carreras de las que solicita alumnos. */
  carreras?: CarreraCorta[];
  carreras_nombres?: string;
  organismo_id: number | null;
  organismo?: string | null;
  docente_asesor_id: number | null;
  docente_asesor?: string | null;
  clasificacion: string;
  clasificacion_label: string;
  colaboradores: string | null;
  area_conocimiento: string;
  area_otra: string | null;
  area_nombre: string;
  perfil_requerido: string;
  num_estudiantes: number;
  modalidad: string;
  modalidad_label: string;
  ubicacion: string | null;
  plazas_ocupadas: number;
  plazas_disponibles: number;
  postulaciones_count?: number;
  objetivo: string;
  planteamiento: string;
  justificacion: string;
  alcances: string;
  limitaciones: string;
  actividades: string | null;
  resultados_esperados: string | null;
  observaciones: string | null;
  /** Botones que este usuario puede usar: los calcula la API. */
  transiciones: EstadoProyecto[];
  editable: boolean;
  puede_asignar: boolean;
  /** Solo para el alumno: si lo guardó. */
  guardado?: boolean;
  url_verificacion: string;
  historial?: Historial[];
  documentos?: Documento[];
  created_at: string;
  updated_at: string;
}

/**
 * Datos que se envían al registrar o corregir. El tipo, el docente y la empresa los toma
 * la API de la sesión; el departamento sale de la carrera principal o del docente.
 */
export interface ProyectoPayload {
  periodo: string;
  titulo: string;
  carreras: number[];
  clasificacion: string;
  colaboradores: string | null;
  /** Empresa: clave de la lista oficial. */
  area_conocimiento?: string;
  area_otra?: string | null;
  /** Docente: texto libre; la API lo compara con las áreas oficiales. */
  area_texto?: string;
  perfil_requerido: string;
  num_estudiantes: number;
  modalidad: string;
  ubicacion: string | null;
  objetivo: string;
  planteamiento: string;
  justificacion: string;
  alcances: string;
  limitaciones: string;
  actividades: string | null;
  resultados_esperados: string | null;
}

export interface TransicionPayload {
  estado: EstadoProyecto;
  observaciones?: string | null;
  /** YYYY-MM-DD */
  fecha_reunion?: string | null;
}

export interface AsignacionPayload {
  docente_asesor_id: number;
  postulaciones: number[];
  observaciones?: string | null;
  fecha_reunion?: string | null;
}

/** Filtros de GET /proyecto. */
export type FiltrosProyecto = {
  q?: string;
  periodo?: string;
  estado?: string;
  tipo?: string;
  departamento_id?: number | null;
  carrera_id?: number | null;
  organismo_id?: number | null;
  area?: string;
  modalidad?: string;
  perfil?: string;
  disponibles?: boolean;
};

export interface RevisionAsistente {
  puntuacion: number;
  faltantes: string[];
  sugerencias: string[];
  /** true si las sugerencias incluyen las del modelo de IA. */
  ia: boolean;
}

export interface Verificacion {
  folio: string;
  titulo: string;
  periodo: string;
  tipo: TipoProyecto;
  estado: EstadoProyecto;
  estado_label: string;
  vigente: boolean;
  departamento: string;
  carrera: string;
  carreras: string;
  organismo: string | null;
  docente_asesor: string | null;
  num_estudiantes: number;
  estudiantes_asignados: number;
  historial: Historial[];
}
