import { inject } from '@angular/core';
import { CanActivateFn, Routes } from '@angular/router';
import { AuthService } from './core/auth/auth.service';
import { autenticado, conRol, perfilPendiente, soloInvitados } from './core/auth/guards';

const inicio = () => import('./inicio/inicio.page').then((m) => m.InicioPage);
const lista = () => import('./proyectos/proyectos-lista.page').then((m) => m.ProyectosListaPage);
const registroLista = () => import('./registros/registro-list.page').then((m) => m.RegistroListPage);
const registroForm = () => import('./registros/registro-form.page').then((m) => m.RegistroFormPage);

/** Empresas: Vinculación. Alumnos: la jefatura consulta. Docentes y personal: Administrador. */
const verRegistros: CanActivateFn = (ruta, estado) => {
  const tipo = ruta.paramMap.get('tipo');
  if (tipo === 'organismo') return conRol('vinculacion')(ruta, estado);
  if (tipo === 'estudiante') return conRol('jefe_carrera')(ruta, estado);
  return conRol('admin')(ruta, estado);
};
const editarRegistros: CanActivateFn = (ruta, estado) =>
  ruta.paramMap.get('tipo') === 'organismo' ? conRol('vinculacion')(ruta, estado) : conRol('admin')(ruta, estado);

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: () => inject(AuthService).inicio() },

  // Públicas
  { path: 'login', canActivate: [soloInvitados], loadComponent: () => import('./auth/login.page').then((m) => m.LoginPage) },
  { path: 'auth/microsoft', loadComponent: () => import('./auth/microsoft.page').then((m) => m.MicrosoftPage) },
  { path: 'verificar/:token', loadComponent: () => import('./verificar/verificar.page').then((m) => m.VerificarPage) },
  {
    path: 'completar-perfil',
    canActivate: [perfilPendiente],
    loadComponent: () => import('./auth/completar-perfil.page').then((m) => m.CompletarPerfilPage),
  },

  // Panel de inicio de cada rol
  { path: 'admin', canActivate: [conRol('admin')], loadComponent: inicio },
  { path: 'alumno', canActivate: [conRol('alumno')], loadComponent: inicio },
  { path: 'docente', canActivate: [conRol('docente')], loadComponent: inicio },
  { path: 'empresa', canActivate: [conRol('empresa')], loadComponent: inicio },
  { path: 'vinculacion', canActivate: [conRol('vinculacion')], loadComponent: inicio },
  { path: 'division', canActivate: [conRol('division')], loadComponent: inicio },
  { path: 'jefatura', canActivate: [conRol('jefe_carrera')], loadComponent: inicio },

  // Proyectos
  {
    path: 'banco',
    canActivate: [conRol('alumno', 'docente', 'jefe_carrera', 'vinculacion', 'division')],
    loadComponent: () => import('./banco/banco.page').then((m) => m.BancoPage),
  },
  {
    path: 'proyectos/nuevo',
    canActivate: [conRol('docente', 'empresa')],
    loadComponent: () => import('./proyectos/proyecto-form.page').then((m) => m.ProyectoFormPage),
  },
  {
    path: 'proyectos/:id/editar',
    canActivate: [conRol('docente', 'empresa')],
    loadComponent: () => import('./proyectos/proyecto-form.page').then((m) => m.ProyectoFormPage),
  },
  {
    path: 'proyecto/:id',
    canActivate: [autenticado],
    loadComponent: () => import('./proyectos/proyecto-detalle.page').then((m) => m.ProyectoDetallePage),
  },
  {
    path: 'mis-proyectos',
    canActivate: [conRol('docente', 'empresa')],
    loadComponent: lista,
    data: { titulo: 'Mis proyectos', estados: [], mios: true },
  },
  {
    path: 'revision/vinculacion',
    canActivate: [conRol('vinculacion')],
    loadComponent: lista,
    data: { titulo: 'Proyectos externos por revisar', estados: ['en_revision_vinculacion'] },
  },
  {
    path: 'revision/canalizados',
    canActivate: [conRol('vinculacion')],
    loadComponent: lista,
    data: { titulo: 'Proyectos canalizados', estados: ['canalizado'] },
  },
  {
    path: 'revision/division',
    canActivate: [conRol('division')],
    loadComponent: lista,
    data: { titulo: 'Proyectos por validar', estados: ['en_validacion_division'] },
  },
  {
    path: 'revision/academica',
    canActivate: [conRol('jefe_carrera')],
    loadComponent: lista,
    data: { titulo: 'Proyectos por revisar', estados: ['publicado', 'en_revision_academica'] },
  },
  {
    path: 'revision/aprobados',
    canActivate: [conRol('jefe_carrera')],
    loadComponent: lista,
    data: { titulo: 'Aprobados por asignar', estados: ['aprobado'] },
  },
  {
    path: 'revision/asignados',
    canActivate: [conRol('jefe_carrera')],
    loadComponent: lista,
    data: { titulo: 'Proyectos asignados', estados: ['asignado'] },
  },

  // Alumno
  {
    path: 'recomendados',
    canActivate: [conRol('alumno')],
    loadComponent: () => import('./alumno/recomendados.page').then((m) => m.RecomendadosPage),
  },
  {
    path: 'guardados',
    canActivate: [conRol('alumno')],
    loadComponent: () => import('./alumno/guardados.page').then((m) => m.GuardadosPage),
  },
  {
    path: 'mis-postulaciones',
    canActivate: [conRol('alumno')],
    loadComponent: () => import('./alumno/mis-postulaciones.page').then((m) => m.MisPostulacionesPage),
  },

  // Registros de personas
  { path: 'registros/:tipo', canActivate: [verRegistros], loadComponent: registroLista },
  { path: 'registros/:tipo/nuevo', canActivate: [editarRegistros], loadComponent: registroForm },
  { path: 'registros/:tipo/:id/editar', canActivate: [editarRegistros], loadComponent: registroForm },
  {
    path: 'mi-empresa',
    canActivate: [conRol('empresa')],
    loadComponent: () => import('./empresa/mi-empresa.page').then((m) => m.MiEmpresaPage),
  },

  // Jefatura, Vinculación y División
  {
    path: 'asignacion-sugerida',
    canActivate: [conRol('jefe_carrera')],
    loadComponent: () => import('./inteligencia/asignacion-sugerida.page').then((m) => m.AsignacionSugeridaPage),
  },
  {
    path: 'indicadores',
    canActivate: [conRol('jefe_carrera', 'vinculacion', 'division')],
    loadComponent: () => import('./indicadores/indicadores.page').then((m) => m.IndicadoresPage),
  },
  {
    path: 'tendencias',
    canActivate: [conRol('jefe_carrera', 'vinculacion', 'division')],
    loadComponent: () => import('./inteligencia/tendencias.page').then((m) => m.TendenciasPage),
  },
  { path: 'roles', canActivate: [conRol('admin')], loadComponent: () => import('./admin/roles.page').then((m) => m.RolesPage) },

  // Cualquier usuario con sesión
  {
    path: 'notificaciones',
    canActivate: [autenticado],
    loadComponent: () => import('./notificaciones/notificaciones.page').then((m) => m.NotificacionesPage),
  },
  { path: 'mi-cuenta', canActivate: [autenticado], loadComponent: () => import('./cuenta/mi-cuenta.page').then((m) => m.MiCuentaPage) },
  { path: 'asistente', canActivate: [autenticado], loadComponent: () => import('./asistente/asistente.page').then((m) => m.AsistentePage) },

  { path: 'no-encontrado', loadComponent: () => import('./shared/not-found/not-found.page').then((m) => m.NotFoundPage) },
  { path: '**', loadComponent: () => import('./shared/not-found/not-found.page').then((m) => m.NotFoundPage) },
];
