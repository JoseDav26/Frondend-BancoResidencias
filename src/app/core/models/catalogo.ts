import type { EstadoProyecto } from './proyecto';
import type { Rol } from './usuario';

export interface OpcionCatalogo {
  id: number;
  nombre: string;
  clave?: string;
  departamento_id?: number;
}

export interface ClaveNombre<T extends string = string> {
  clave: T;
  nombre: string;
}

/** Respuesta de GET /catalogos: todo lo que llena las listas desplegables. */
export interface Catalogos {
  departamentos: OpcionCatalogo[];
  carreras: OpcionCatalogo[];
  docentes: OpcionCatalogo[];
  organismos: OpcionCatalogo[];
  /** Periodos que tienen proyectos (para filtrar). */
  periodos: string[];
  /** Los dos periodos siguientes (para registrar). */
  periodos_registro: string[];
  areas: ClaveNombre[];
  clasificaciones: ClaveNombre[];
  modalidades: ClaveNombre[];
  estados: ClaveNombre<EstadoProyecto>[];
  sectores: string[];
  giros: ClaveNombre[];
  estados_republica: string[];
  num_estudiantes: number[];
  roles: ClaveNombre<Rol>[];
}
