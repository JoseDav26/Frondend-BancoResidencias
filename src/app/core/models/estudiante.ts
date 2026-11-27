export interface Estudiante {
  id: number;
  numero_control: string;
  nombre: string;
  correo: string;
  telefono: string | null;
  carrera_id: number;
  carrera?: string;
  semestre: number;
  conocimientos: string | null;
  intereses: string | null;
}
