import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonContent, IonSpinner, IonTextarea } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { AuthService } from '../core/auth/auth.service';
import { AgenteService, MensajeChat } from '../core/services/agente.service';

const SUGERENCIAS: Record<string, string[]> = {
  alumno: ['¿Qué proyectos me recomiendas?', '¿Cómo va mi postulación?', '¿Qué documentos necesito para la residencia?'],
  docente: ['¿En qué estado están mis proyectos?', '¿Cómo mejoro los objetivos de mi propuesta?'],
  empresa: ['¿En qué estado están mis proyectos?', '¿Qué sigue después de enviar a revisión?'],
  jefe_carrera: ['¿Qué proyectos esperan revisión académica?', '¿Cuántos alumnos siguen sin proyecto?'],
};

/** Chat con el agente de IA. El servidor solo le deja consultar lo que el usuario puede ver. */
@Component({
  selector: 'app-asistente',
  imports: [FormsModule, IonContent, IonButton, IonTextarea, IonSpinner],
  styles: `
    .chat { display: flex; flex-direction: column; gap: 10px; min-height: 50vh; }
    .burbuja { max-width: 80%; padding: 10px 14px; border-radius: 14px; white-space: pre-wrap; line-height: 1.5; }
    .user { align-self: flex-end; background: var(--ion-color-primary); color: #fff; border-bottom-right-radius: 4px; }
    .assistant { align-self: flex-start; background: var(--app-surface, #fff); border: 1px solid var(--app-border, #dfe5ee); border-bottom-left-radius: 4px; }
    .entrada { display: flex; gap: 8px; align-items: flex-end; margin-top: 12px; }
    .entrada ion-textarea { flex: 1; }
  `,
  template: `
    <ion-content>
      <div class="app-container" style="max-width: 820px">
        <p class="app-migas">Asistente</p>
        <h1 class="app-page-title">Asistente del banco</h1>
        <p class="app-aviso">Responde con los datos del sistema que tú puedes ver. No toma decisiones por ti: confirma siempre en la pantalla correspondiente.</p>

        <div class="chat app-seccion" #chat>
          @for (m of mensajes(); track $index) {
            <div class="burbuja" [class]="m.role">{{ m.content }}</div>
          } @empty {
            <div class="app-state">
              <h2>¿En qué te ayudo?</h2>
              <div class="app-acciones">
                @for (s of sugerencias; track s) {
                  <ion-button size="small" fill="outline" (click)="enviar(s)">{{ s }}</ion-button>
                }
              </div>
            </div>
          }
          @if (pensando()) {
            <div class="burbuja assistant"><ion-spinner name="dots"></ion-spinner></div>
          }
        </div>
        @if (error(); as mensaje) {
          <p class="app-form-error">{{ mensaje }}</p>
        }
        <div class="entrada">
          <ion-textarea fill="outline" placeholder="Escribe tu pregunta" [autoGrow]="true" rows="1" maxlength="2000" [(ngModel)]="texto" (keydown.enter)="alEnter($event)"></ion-textarea>
          <ion-button [disabled]="pensando() || !texto.trim()" (click)="enviar(texto)">Enviar</ion-button>
        </div>
      </div>
    </ion-content>
  `,
})
export class AsistentePage {
  private readonly agente = inject(AgenteService);
  private readonly auth = inject(AuthService);
  private readonly chat = viewChild<ElementRef<HTMLElement>>('chat');

  readonly mensajes = signal<MensajeChat[]>([]);
  readonly pensando = signal(false);
  readonly error = signal<string | null>(null);
  readonly sugerencias = SUGERENCIAS[this.auth.usuario()?.rol ?? ''] ?? ['¿Qué puedo hacer en el sistema?'];
  texto = '';

  alEnter(evento: Event) {
    const tecla = evento as KeyboardEvent;
    if (tecla.shiftKey) return;
    tecla.preventDefault();
    this.enviar(this.texto);
  }

  enviar(texto: string) {
    const limpio = texto.trim();
    if (!limpio || this.pensando()) return;
    this.texto = '';
    this.error.set(null);
    this.mensajes.update((m) => [...m, { role: 'user', content: limpio }]);
    this.pensando.set(true);
    this.bajar();
    this.agente.chat(this.mensajes()).subscribe({
      next: (r) => {
        this.mensajes.update((m) => [...m, { role: 'assistant', content: r.respuesta }]);
        this.pensando.set(false);
        this.bajar();
      },
      error: (e: ApiError) => {
        this.error.set(e.status === 429 ? 'Enviaste muchas preguntas seguidas. Espera un minuto.' : e.message);
        this.pensando.set(false);
      },
    });
  }

  private bajar() {
    setTimeout(() => this.chat()?.nativeElement.lastElementChild?.scrollIntoView({ behavior: 'smooth' }));
  }
}
