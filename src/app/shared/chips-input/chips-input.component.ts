import { Component, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IonButton, IonIcon, IonInput, IonItem } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { closeCircle } from 'ionicons/icons';

/**
 * Campo de etiquetas escribibles: el usuario escribe una palabra y presiona Enter o coma.
 * El valor del formulario es el texto separado por comas, que es lo que guarda la API
 * en conocimientos e intereses.
 */
@Component({
  selector: 'app-chips-input',
  imports: [IonItem, IonInput, IonButton, IonIcon],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ChipsInputComponent), multi: true }],
  template: `
    <ion-item class="app-field" lines="none">
      <ion-input
        [label]="etiqueta()"
        labelPlacement="stacked"
        fill="outline"
        [placeholder]="ayuda()"
        [value]="texto()"
        (ionInput)="texto.set($event.detail.value ?? '')"
        (keydown.enter)="agregar($event)"
        (keydown)="comaAgrega($event)"
        (ionBlur)="agregar(); tocado()"
        [disabled]="deshabilitado()"
      ></ion-input>
    </ion-item>
    @if (chips().length > 0) {
      <div class="app-filtros-activos">
        @for (c of chips(); track c) {
          <span class="app-chip">
            {{ c }}
            @if (!deshabilitado()) {
              <ion-button fill="clear" size="small" [attr.aria-label]="'Quitar ' + c" (click)="quitar(c)">
                <ion-icon slot="icon-only" name="close-circle"></ion-icon>
              </ion-button>
            }
          </span>
        }
      </div>
    }
  `,
})
export class ChipsInputComponent implements ControlValueAccessor {
  readonly etiqueta = input('Etiquetas');
  readonly ayuda = input('Escribe y presiona Enter');
  readonly chips = signal<string[]>([]);
  readonly texto = signal('');
  readonly deshabilitado = signal(false);

  private cambio: (valor: string) => void = () => {};
  tocado: () => void = () => {};

  constructor() {
    addIcons({ closeCircle });
  }

  writeValue(valor: string | null): void {
    this.chips.set(
      (valor ?? '')
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t !== ''),
    );
  }

  registerOnChange(fn: (valor: string) => void): void {
    this.cambio = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.tocado = fn;
  }

  setDisabledState(deshabilitado: boolean): void {
    this.deshabilitado.set(deshabilitado);
  }

  comaAgrega(evento: KeyboardEvent) {
    if (evento.key === ',') {
      this.agregar(evento);
    }
  }

  agregar(evento?: Event) {
    evento?.preventDefault();
    const nuevos = this.texto()
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t !== '' && !this.chips().includes(t));
    if (nuevos.length > 0) {
      this.fijar([...this.chips(), ...nuevos]);
    }
    this.texto.set('');
  }

  quitar(chip: string) {
    this.fijar(this.chips().filter((c) => c !== chip));
  }

  private fijar(chips: string[]) {
    this.chips.set(chips);
    this.cambio(chips.join(', '));
  }
}
