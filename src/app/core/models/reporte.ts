import type { EstadoProyecto } from './proyecto';

export interface Conteo {
  nombre: string;
  total: number;
}

export interface Indicadores {
  total_proyectos: number;
  por_estado: (Conteo & { clave: EstadoProyecto })[];
  por_tipo: Conteo[];
  por_departamento: Conteo[];
  por_carrera: Conteo[];
  por_organismo: Conteo[];
  proyectos_disponibles: number;
  plazas_ofertadas: number;
  plazas_ocupadas: number;
  total_postulaciones: number;
  estudiantes_postulados: number;
  estudiantes_asignados: number;
  docentes_participantes: number;
  organismos_participantes: number;
}

export type FiltrosReporte = {
  periodo?: string;
  departamento_id?: number | null;
  tipo?: string;
};

export interface Notificacion {
  id: number;
  titulo: string;
  mensaje: string;
  leida: boolean;
  created_at: string;
}

export interface Bandeja {
  no_leidas: number;
  items: Notificacion[];
}
