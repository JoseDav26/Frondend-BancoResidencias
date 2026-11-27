import { FormControl, FormRecord, ValidatorFn, Validators } from '@angular/forms';
import { listaRequerida, textoRequerido } from '../core/forms/validators';
import { TipoRegistro } from '../core/services/registro.service';

export type TipoCampo = 'text' | 'email' | 'tel' | 'password' | 'textarea' | 'select' | 'multiselect' | 'toggle';
export type FuenteOpciones = 'departamentos' | 'carreras' | 'sectores' | 'giros' | 'estados_republica' | 'roles_personal' | 'semestres';
export type ValorCampo = string | number | boolean | number[] | null;

export interface CampoRegistro {
  nombre: string;
  etiqueta: string;
  tipo: TipoCampo;
  requerido?: boolean;
  min?: number;
  max?: number;
  opciones?: FuenteOpciones;
  ayuda?: string;
  /** Solo al crear (por ejemplo, la contraseña del administrador). */
  soloAlta?: boolean;
  /** El campo se muestra solo si otro campo tiene alguno de estos valores. */
  visibleSi?: { campo: string; valores: ValorCampo[] };
  /** Valor inicial al crear. */
  inicial?: ValorCampo;
}

export interface ColumnaRegistro {
  campo: string;
  etiqueta: string;
}

export interface FiltroRegistro {
  campo: string;
  etiqueta: string;
  opciones: FuenteOpciones | 'activo';
}

export interface ConfigRegistro {
  singular: string;
  plural: string;
  /** false: no hay alta desde aquí (los alumnos se registran solos con Microsoft). */
  alta: boolean;
  columnas: ColumnaRegistro[];
  filtros: FiltroRegistro[];
  campos: CampoRegistro[];
}

/** Criterio: lista desplegable para lo que existe en la base o es catálogo cerrado; texto para lo propio. */
export const REGISTROS: Record<TipoRegistro, ConfigRegistro> = {
  usuario: {
    singular: 'usuario del personal',
    plural: 'Usuarios del personal',
    alta: true,
    columnas: [
      { campo: 'name', etiqueta: 'Nombre' },
      { campo: 'email', etiqueta: 'Correo' },
      { campo: 'rol_label', etiqueta: 'Rol' },
      { campo: 'carreras_nombres', etiqueta: 'Carreras' },
      { campo: 'activo', etiqueta: 'Estado' },
    ],
    filtros: [],
    campos: [
      { nombre: 'name', etiqueta: 'Nombre', tipo: 'text', requerido: true, min: 3, max: 150 },
      { nombre: 'email', etiqueta: 'Correo', tipo: 'email', requerido: true, max: 150, ayuda: 'Su cuenta Microsoft institucional.' },
      { nombre: 'rol', etiqueta: 'Rol', tipo: 'select', requerido: true, opciones: 'roles_personal' },
      {
        nombre: 'carreras',
        etiqueta: 'Carreras a su cargo',
        tipo: 'multiselect',
        opciones: 'carreras',
        visibleSi: { campo: 'rol', valores: ['jefe_carrera'] },
        ayuda: 'Puede elegir dos o más carreras.',
      },
      {
        nombre: 'password',
        etiqueta: 'Contraseña',
        tipo: 'password',
        min: 8,
        visibleSi: { campo: 'rol', valores: ['admin'] },
        ayuda: 'Solo el administrador entra con contraseña. Al editar, déjela vacía para conservarla.',
      },
      { nombre: 'activo', etiqueta: 'Cuenta activa', tipo: 'toggle', inicial: true },
    ],
  },
  docente: {
    singular: 'docente',
    plural: 'Docentes',
    alta: true,
    columnas: [
      { campo: 'nombre', etiqueta: 'Nombre' },
      { campo: 'correo', etiqueta: 'Correo' },
      { campo: 'departamento', etiqueta: 'Departamento' },
      { campo: 'carrera', etiqueta: 'Carrera' },
      { campo: 'activo', etiqueta: 'Estado' },
    ],
    filtros: [
      { campo: 'departamento_id', etiqueta: 'Departamento', opciones: 'departamentos' },
      { campo: 'carrera_id', etiqueta: 'Carrera', opciones: 'carreras' },
    ],
    campos: [
      { nombre: 'nombre', etiqueta: 'Nombre completo', tipo: 'text', requerido: true, min: 3, max: 150 },
      { nombre: 'correo', etiqueta: 'Correo institucional', tipo: 'email', requerido: true, max: 150, ayuda: 'Con este correo inicia sesión en Microsoft.' },
      { nombre: 'telefono', etiqueta: 'Teléfono (opcional)', tipo: 'tel', max: 20 },
      { nombre: 'departamento_id', etiqueta: 'Departamento', tipo: 'select', requerido: true, opciones: 'departamentos' },
      { nombre: 'carrera_id', etiqueta: 'Carrera', tipo: 'select', requerido: true, opciones: 'carreras', ayuda: 'Una sola carrera: define qué proyectos ve en el banco.' },
    ],
  },
  organismo: {
    singular: 'empresa',
    plural: 'Empresas',
    alta: true,
    columnas: [
      { campo: 'nombre', etiqueta: 'Razón social' },
      { campo: 'giro_label', etiqueta: 'Giro' },
      { campo: 'municipio', etiqueta: 'Municipio' },
      { campo: 'contacto', etiqueta: 'Contacto' },
      { campo: 'telefono', etiqueta: 'Teléfono' },
      { campo: 'proyectos_count', etiqueta: 'Proyectos' },
      { campo: 'validado', etiqueta: 'Estado' },
    ],
    filtros: [
      { campo: 'giro', etiqueta: 'Giro', opciones: 'giros' },
      { campo: 'sector', etiqueta: 'Sector', opciones: 'sectores' },
      { campo: 'estado_republica', etiqueta: 'Entidad', opciones: 'estados_republica' },
      { campo: 'validado', etiqueta: 'Estado', opciones: 'activo' },
    ],
    campos: [
      { nombre: 'nombre', etiqueta: 'Razón social', tipo: 'text', requerido: true, min: 3, max: 200 },
      { nombre: 'nombre_comercial', etiqueta: 'Nombre comercial (opcional)', tipo: 'text', max: 200 },
      { nombre: 'rfc', etiqueta: 'RFC', tipo: 'text', min: 12, max: 13 },
      { nombre: 'sector', etiqueta: 'Sector', tipo: 'select', requerido: true, opciones: 'sectores' },
      { nombre: 'giro', etiqueta: 'Giro', tipo: 'select', opciones: 'giros' },
      { nombre: 'direccion', etiqueta: 'Dirección', tipo: 'text', max: 255 },
      { nombre: 'estado_republica', etiqueta: 'Entidad federativa', tipo: 'select', opciones: 'estados_republica', inicial: 'Oaxaca' },
      { nombre: 'municipio', etiqueta: 'Municipio', tipo: 'text', max: 100 },
      { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', max: 20 },
      {
        nombre: 'correo',
        etiqueta: 'Correo electrónico',
        tipo: 'email',
        requerido: true,
        max: 150,
        ayuda: 'Debe ser una cuenta Microsoft (Outlook, Hotmail o Microsoft 365): con ella la empresa inicia sesión.',
      },
      { nombre: 'contacto', etiqueta: 'Persona de contacto', tipo: 'text', requerido: true, min: 3, max: 150 },
      { nombre: 'cargo_contacto', etiqueta: 'Cargo del contacto', tipo: 'text', max: 100 },
      { nombre: 'descripcion', etiqueta: 'Descripción (opcional)', tipo: 'textarea', max: 2000 },
      { nombre: 'validado', etiqueta: 'Empresa activa (puede iniciar sesión)', tipo: 'toggle', inicial: true },
    ],
  },
  estudiante: {
    singular: 'alumno',
    plural: 'Alumnos',
    alta: false,
    columnas: [
      { campo: 'numero_control', etiqueta: 'Número de control' },
      { campo: 'nombre', etiqueta: 'Nombre' },
      { campo: 'carrera', etiqueta: 'Carrera' },
      { campo: 'semestre', etiqueta: 'Semestre' },
    ],
    filtros: [{ campo: 'carrera_id', etiqueta: 'Carrera', opciones: 'carreras' }],
    campos: [
      { nombre: 'nombre', etiqueta: 'Nombre completo', tipo: 'text', requerido: true, min: 3, max: 150 },
      { nombre: 'carrera_id', etiqueta: 'Carrera', tipo: 'select', requerido: true, opciones: 'carreras', ayuda: 'Solo el administrador puede cambiarla.' },
      { nombre: 'semestre', etiqueta: 'Semestre', tipo: 'select', requerido: true, opciones: 'semestres' },
      { nombre: 'telefono', etiqueta: 'Teléfono (opcional)', tipo: 'tel', max: 20 },
    ],
  },
};

export function esTipoRegistro(valor: string): valor is TipoRegistro {
  return Object.hasOwn(REGISTROS, valor);
}

export function crearFormRegistro(campos: CampoRegistro[]): FormRecord<FormControl<ValorCampo>> {
  const form = new FormRecord<FormControl<ValorCampo>>({});
  for (const campo of campos) {
    const reglas: ValidatorFn[] = [];
    if (campo.requerido) {
      reglas.push(campo.tipo === 'multiselect' ? listaRequerida : Validators.required);
      if (campo.tipo !== 'select' && campo.tipo !== 'multiselect') reglas.push(textoRequerido);
    }
    if (campo.tipo === 'email') reglas.push(Validators.email);
    if (campo.min !== undefined) reglas.push(Validators.minLength(campo.min));
    if (campo.max !== undefined) reglas.push(Validators.maxLength(campo.max));
    const inicial = campo.inicial ?? (campo.tipo === 'toggle' ? false : campo.tipo === 'multiselect' ? [] : null);
    form.addControl(campo.nombre, new FormControl<ValorCampo>(inicial, reglas));
  }
  return form;
}
