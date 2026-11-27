import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Falla con `required` si el texto está vacío o solo tiene espacios. */
export function textoRequerido(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  return typeof valor === 'string' && valor.trim() === '' ? { required: true } : null;
}

/** Lista con al menos un elemento (multiselección de carreras, por ejemplo). */
export function listaRequerida(control: AbstractControl): ValidationErrors | null {
  const valor = control.value;
  return Array.isArray(valor) && valor.length > 0 ? null : { required: true };
}

/** Fecha de hoy en hora local, como YYYY-MM-DD. Con `dias` se suma ese número de días. */
export function hoyIso(dias = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}
