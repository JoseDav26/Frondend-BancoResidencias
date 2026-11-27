import type { Estudiante } from './estudiante';

export type Rol = 'admin' | 'alumno' | 'docente' | 'empresa' | 'vinculacion' | 'division' | 'jefe_carrera';

export interface CarreraFiltro {
  id: number;
  clave: string;
  nombre: string;
}

export interface Usuario {
  id: number;
  name: string;
  email: string;
  rol: Rol;
  rol_label: string;
  activo: boolean;
  estudiante_id: number | null;
  docente_id: number | null;
  organismo_id: number | null;
  /** false mientras el alumno no completa su perfil académico. */
  perfil_completo: boolean;
  microsoft_vinculado: boolean;
  estudiante?: Estudiante | null;
  /** Personal: ids de sus carreras (jefatura). */
  carreras?: number[];
  carreras_nombres?: string;
  /** Alumno, docente y jefatura: carreras con las que el servidor filtra lo que ve. */
  carreras_filtro?: CarreraFiltro[];
}

export interface Sesion {
  token: string;
  usuario: Usuario;
}

export interface CompletarPerfilPayload {
  nombre: string;
  carrera_id: number;
  semestre: number;
  telefono: string | null;
  conocimientos: string | null;
  intereses: string | null;
}

export type PerfilAcademicoPayload = Partial<Pick<Estudiante, 'telefono' | 'semestre' | 'conocimientos' | 'intereses'>>;
