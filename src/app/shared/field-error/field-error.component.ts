import { Component, computed, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';

/** Muestra el primer error de un control cuando el usuario ya lo tocó o lo escribió. */
@Component({
  selector: 'app-field-error',
  template: `
    @if (mensaje(); as texto) {
      <span class="app-field-error">{{ texto }}</span>
    }
  `,
})
export class FieldErrorComponent {
  readonly control = input.required<AbstractControl>();

  private readonly cambios = toSignal(
    toObservable(this.control).pipe(switchMap((c) => c.events.pipe(startWith(null)))),
  );

  readonly mensaje = computed(() => {
    this.cambios();
    const control = this.control();
    if (!control.errors || !(control.touched || control.dirty)) {
      return null;
    }
    const e = control.errors;
    if (e['server']) return e['server'] as string;
    if (e['required']) return 'Este campo es obligatorio.';
    if (e['minlength']) return `Escribe al menos ${e['minlength'].requiredLength} caracteres.`;
    if (e['maxlength']) return `Escribe máximo ${e['maxlength'].requiredLength} caracteres.`;
    if (e['email']) return 'Escribe un correo válido.';
    if (e['pattern']) return 'El formato no es válido.';
    return 'El valor no es válido.';
  });
}
