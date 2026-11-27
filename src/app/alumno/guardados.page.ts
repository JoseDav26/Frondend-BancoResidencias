import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonButton, IonContent, IonSpinner } from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { Proyecto } from '../core/models/proyecto';
import { ProyectoService } from '../core/services/proyecto.service';
import { TarjetaProyectoComponent } from '../shared/tarjeta-proyecto/tarjeta-proyecto.component';

@Component({
  selector: 'app-guardados',
  imports: [RouterLink, IonContent, IonButton, IonSpinner, TarjetaProyectoComponent],
  template: `
    <ion-content>
      <div class="app-container">
        <p class="app-migas">Alumno / Proyectos guardados</p>
        <h1 class="app-page-title">Proyectos guardados</h1>
        @if (cargando()) {
          <div class="app-state"><ion-spinner></ion-spinner></div>
        } @else if (error(); as mensaje) {
          <div class="app-state"><p>{{ mensaje }}</p><ion-button (click)="cargar()">Reintentar</ion-button></div>
        } @else if (items().length === 0) {
          <div class="app-state">
            <h2>No has guardado proyectos</h2>
            <p>Usa el botón Guardar en el banco para revisarlos después.</p>
            <ion-button routerLink="/banco">Ir al banco</ion-button>
          </div>
        }
        <div class="app-grid">
          @for (p of items(); track p.id) {
            <app-tarjeta-proyecto [proyecto]="p" [puedeGuardar]="true" (alternarGuardado)="quitar($event)" />
          }
        </div>
      </div>
    </ion-content>
  `,
})
export class GuardadosPage {
  private readonly proyectos = inject(ProyectoService);
  readonly items = signal<Proyecto[]>([]);
  readonly cargando = signal(false);
  readonly error = signal<string | null>(null);

  ionViewWillEnter() {
    this.cargar();
  }

  cargar() {
    this.cargando.set(true);
    this.error.set(null);
    this.proyectos.guardados().subscribe({
      next: (lista) => {
        this.items.set(lista);
        this.cargando.set(false);
      },
      error: (e: ApiError) => {
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }

  quitar(p: Proyecto) {
    this.proyectos.quitarGuardado(p.id).subscribe({ next: () => this.items.update((l) => l.filter((x) => x.id !== p.id)) });
  }
}
