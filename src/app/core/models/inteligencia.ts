/** Respuesta de GET /asignacion/sugerida. */
export interface PropuestaAlumno {
  postulacion_id: number;
  estudiante_id: number;
  estudiante: string;
  carrera: string | null;
  afinidad: number;
  razones: string[];
}

export interface PropuestaProyecto {
  proyecto_id: number;
  folio: string | null;
  titulo: string;
  estado: string;
  carrera: string | null;
  plazas_disponibles: number;
  propuestos: PropuestaAlumno[];
  plazas_sin_cubrir: number;
  listo_para_formalizar: boolean;
}

export interface AsignacionSugerida {
  resumen: { proyectos: number; estudiantes_propuestos: number; estudiantes_sin_lugar: number; afinidad_promedio: number };
  proyectos: PropuestaProyecto[];
  sin_lugar: { estudiante_id: number; estudiante: string; motivo: string }[];
}

/** Respuesta de GET /reporte/tendencias. */
export type Tendencia = 'sube' | 'baja' | 'estable' | 'sin datos';

export interface SerieTendencia {
  nombre: string;
  por_periodo: Record<string, number>;
  total: number;
  proyeccion: number;
  tendencia: Tendencia;
}

export interface Tendencias {
  periodos: string[];
  siguiente_periodo: string | null;
  serie: { periodo: string; proyectos: number; plazas: number; externos: number; organismos: number }[];
  proyeccion: { proyectos: { valor: number; tendencia: Tendencia }; plazas: { valor: number; tendencia: Tendencia } };
  areas: (SerieTendencia & { clave: string })[];
  carreras: (SerieTendencia & { id: number })[];
  perfiles: { conocimiento: string; proyectos_que_lo_piden: number; estudiantes_que_lo_tienen: number; area_de_oportunidad: boolean }[];
  nota: string;
}
