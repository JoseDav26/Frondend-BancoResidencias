import { Rol } from '../core/models/usuario';

export interface OpcionMenu {
  titulo: string;
  url: string;
  icono: string;
}

/** Menú lateral de cada rol, como en el prompt de Figma. Notificaciones, Mi cuenta y Salir se agregan al final. */
export const MENU_POR_ROL: Record<Rol, OpcionMenu[]> = {
  admin: [
    { titulo: 'Inicio', url: '/admin', icono: 'grid-outline' },
    { titulo: 'Usuarios del personal', url: '/registros/usuario', icono: 'shield-checkmark-outline' },
    { titulo: 'Docentes', url: '/registros/docente', icono: 'school-outline' },
    { titulo: 'Alumnos', url: '/registros/estudiante', icono: 'people-outline' },
    { titulo: 'Empresas', url: '/registros/organismo', icono: 'business-outline' },
    { titulo: 'Proyectos', url: '/banco', icono: 'folder-open-outline' },
    { titulo: 'Indicadores y reportes', url: '/indicadores', icono: 'bar-chart-outline' },
    { titulo: 'Tendencias', url: '/tendencias', icono: 'trending-up-outline' },
    { titulo: 'Roles y permisos', url: '/roles', icono: 'key-outline' },
  ],
  alumno: [
    { titulo: 'Inicio', url: '/alumno', icono: 'grid-outline' },
    { titulo: 'Banco de proyectos', url: '/banco', icono: 'folder-open-outline' },
    { titulo: 'Recomendados para mí', url: '/recomendados', icono: 'sparkles-outline' },
    { titulo: 'Proyectos guardados', url: '/guardados', icono: 'bookmark-outline' },
    { titulo: 'Mis postulaciones', url: '/mis-postulaciones', icono: 'document-text-outline' },
  ],
  docente: [
    { titulo: 'Inicio', url: '/docente', icono: 'grid-outline' },
    { titulo: 'Registrar proyecto', url: '/proyectos/nuevo', icono: 'add-circle-outline' },
    { titulo: 'Mis proyectos', url: '/mis-proyectos', icono: 'folder-outline' },
    { titulo: 'Banco de proyectos', url: '/banco', icono: 'folder-open-outline' },
  ],
  empresa: [
    { titulo: 'Inicio', url: '/empresa', icono: 'grid-outline' },
    { titulo: 'Registrar proyecto', url: '/proyectos/nuevo', icono: 'add-circle-outline' },
    { titulo: 'Mis proyectos', url: '/mis-proyectos', icono: 'folder-outline' },
    { titulo: 'Datos de mi empresa', url: '/mi-empresa', icono: 'business-outline' },
  ],
  vinculacion: [
    { titulo: 'Inicio', url: '/vinculacion', icono: 'grid-outline' },
    { titulo: 'Empresas', url: '/registros/organismo', icono: 'business-outline' },
    { titulo: 'Registrar empresa', url: '/registros/organismo/nuevo', icono: 'add-circle-outline' },
    { titulo: 'Externos por revisar', url: '/revision/vinculacion', icono: 'checkmark-done-outline' },
    { titulo: 'Proyectos canalizados', url: '/revision/canalizados', icono: 'paper-plane-outline' },
    { titulo: 'Proyectos por empresa', url: '/banco', icono: 'folder-open-outline' },
    { titulo: 'Indicadores', url: '/indicadores', icono: 'bar-chart-outline' },
    { titulo: 'Tendencias', url: '/tendencias', icono: 'trending-up-outline' },
  ],
  division: [
    { titulo: 'Inicio', url: '/division', icono: 'grid-outline' },
    { titulo: 'Por validar', url: '/revision/division', icono: 'checkmark-done-outline' },
    { titulo: 'Banco de proyectos', url: '/banco', icono: 'folder-open-outline' },
    { titulo: 'Indicadores', url: '/indicadores', icono: 'bar-chart-outline' },
    { titulo: 'Tendencias', url: '/tendencias', icono: 'trending-up-outline' },
  ],
  jefe_carrera: [
    { titulo: 'Inicio', url: '/jefatura', icono: 'grid-outline' },
    { titulo: 'Por revisar', url: '/revision/academica', icono: 'checkmark-done-outline' },
    { titulo: 'Aprobados por asignar', url: '/revision/aprobados', icono: 'people-circle-outline' },
    { titulo: 'Asignación sugerida', url: '/asignacion-sugerida', icono: 'sparkles-outline' },
    { titulo: 'Asignados', url: '/revision/asignados', icono: 'paper-plane-outline' },
    { titulo: 'Banco de proyectos', url: '/banco', icono: 'folder-open-outline' },
    { titulo: 'Alumnos', url: '/registros/estudiante', icono: 'people-outline' },
    { titulo: 'Indicadores y reportes', url: '/indicadores', icono: 'bar-chart-outline' },
    { titulo: 'Tendencias', url: '/tendencias', icono: 'trending-up-outline' },
  ],
};

export const MENU_COMUN: OpcionMenu[] = [
  { titulo: 'Asistente de IA', url: '/asistente', icono: 'chatbubbles-outline' },
  { titulo: 'Notificaciones', url: '/notificaciones', icono: 'notifications-outline' },
  { titulo: 'Mi cuenta', url: '/mi-cuenta', icono: 'person-circle-outline' },
];
