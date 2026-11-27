import { Component, input } from '@angular/core';

/** Etiqueta de color para el estado de un proyecto o de una postulación. */
@Component({
  selector: 'app-estado-badge',
  template: `<span [class]="'app-chip estado-' + estado()">{{ etiqueta() }}</span>`,
})
export class EstadoBadgeComponent {
  readonly estado = input.required<string>();
  readonly etiqueta = input.required<string>();
}
