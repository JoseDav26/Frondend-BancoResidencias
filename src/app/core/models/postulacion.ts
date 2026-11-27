import type { EstadoProyecto, Proyecto } from './proyecto';

export type EstadoPostulacion = 'en_revision' | 'aceptada' | 'rechazada';

/** Etiquetas que ve el alumno, como en el diseño. */
export const ETIQUETA_POSTULACION: Record<EstadoPostulacion, string> = {
  en_revision: 'En revisión',
  aceptada: 'Asignado al proyecto',
  rechazada: 'No seleccionado',
};

export interface Postulacion {
  id: number;
  proyecto_id: number;
  estudiante_id: number;
  motivacion: string | null;
  afinidad: number;
  estado: EstadoPostulacion;
  estado_label: string;
  observaciones: string | null;
  proyecto?: { id: number; folio: string | null; titulo: string; estado: EstadoProyecto; estado_label: string };
  estudiante?: { id: number; numero_control: string; nombre: string; carrera: string | null; semestre: number };
  created_at: string;
}

export interface Recomendacion {
  proyecto: Proyecto;
  afinidad: number;
  nivel: 'alta' | 'media' | 'baja';
  razones: string[];
}
