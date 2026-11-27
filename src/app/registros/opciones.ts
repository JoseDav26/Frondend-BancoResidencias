import { Catalogos } from '../core/models/catalogo';
import { FuenteOpciones } from './registro-config';

export interface Opcion {
  valor: number | string;
  texto: string;
}

const NOMBRE_SECTOR: Record<string, string> = { publico: 'Público', privado: 'Privado', social: 'Social', educativo: 'Educativo' };
const ROLES_PERSONAL = ['admin', 'jefe_carrera', 'vinculacion', 'division'];

/** Opciones de una lista desplegable, tomadas de GET /catalogos. */
export function opcionesDe(c: Catalogos | null, fuente: FuenteOpciones | undefined): Opcion[] {
  if (!c || !fuente) return [];
  switch (fuente) {
    case 'departamentos':
      return c.departamentos.map((d) => ({ valor: d.id, texto: d.nombre }));
    case 'carreras':
      return c.carreras.map((d) => ({ valor: d.id, texto: d.nombre }));
    case 'sectores':
      return c.sectores.map((s) => ({ valor: s, texto: NOMBRE_SECTOR[s] ?? s }));
    case 'giros':
      return c.giros.map((g) => ({ valor: g.clave, texto: g.nombre }));
    case 'estados_republica':
      return c.estados_republica.map((e) => ({ valor: e, texto: e }));
    case 'roles_personal':
      return c.roles.filter((r) => ROLES_PERSONAL.includes(r.clave)).map((r) => ({ valor: r.clave, texto: r.nombre }));
    case 'semestres':
      return Array.from({ length: 14 }, (_, i) => ({ valor: i + 1, texto: `${i + 1}.º semestre` }));
  }
}
