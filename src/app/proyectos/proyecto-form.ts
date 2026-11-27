import { FormBuilder, Validators } from '@angular/forms';
import { listaRequerida, textoRequerido } from '../core/forms/validators';

/** Campos largos del formato institucional, en el orden del formato de Word. */
export const CAMPOS_TEXTO = [
  { campo: 'objetivo', etiqueta: 'Objetivo', obligatorio: true },
  { campo: 'planteamiento', etiqueta: 'Planteamiento del problema', obligatorio: true },
  { campo: 'justificacion', etiqueta: 'Justificación', obligatorio: true },
  { campo: 'alcances', etiqueta: 'Alcances', obligatorio: true },
  { campo: 'limitaciones', etiqueta: 'Limitaciones y restricciones', obligatorio: true },
  { campo: 'actividades', etiqueta: 'Actividades (opcional, una por renglón)', obligatorio: false },
  { campo: 'resultados_esperados', etiqueta: 'Resultados esperados (opcional)', obligatorio: false },
] as const;

export type CampoTexto = (typeof CAMPOS_TEXTO)[number]['campo'];

/**
 * Formulario de proyecto con las reglas de la API. `area` guarda la clave oficial (empresa)
 * o el texto libre (docente); la página decide cuál enviar.
 */
export function crearFormProyecto(fb: FormBuilder, periodo: string) {
  const texto = [Validators.required, textoRequerido, Validators.minLength(20), Validators.maxLength(3000)];
  return fb.nonNullable.group({
    periodo: [periodo, Validators.required],
    titulo: ['', [Validators.required, textoRequerido, Validators.minLength(10), Validators.maxLength(255)]],
    clasificacion: ['aplicado', Validators.required],
    area: ['', [Validators.required, textoRequerido, Validators.maxLength(100)]],
    area_otra: ['', Validators.maxLength(100)],
    colaboradores: ['', Validators.maxLength(500)],
    carreras: fb.nonNullable.control<number[]>([], listaRequerida),
    num_estudiantes: fb.nonNullable.control(1, [Validators.required, Validators.min(1), Validators.max(5)]),
    perfil_requerido: ['', [Validators.required, textoRequerido, Validators.minLength(10), Validators.maxLength(1000)]],
    modalidad: ['presencial', Validators.required],
    ubicacion: ['Salina Cruz, Oax.', Validators.maxLength(150)],
    objetivo: ['', texto],
    planteamiento: ['', texto],
    justificacion: ['', texto],
    alcances: ['', texto],
    limitaciones: ['', texto],
    actividades: ['', Validators.maxLength(3000)],
    resultados_esperados: ['', Validators.maxLength(3000)],
  });
}
