import { Component, computed, effect, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuButton,
  IonMenuToggle,
  IonRouterOutlet,
  IonSplitPane,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  addCircleOutline,
  barChartOutline,
  bookmarkOutline,
  businessOutline,
  chatbubblesOutline,
  checkmarkDoneOutline,
  documentTextOutline,
  folderOpenOutline,
  folderOutline,
  gridOutline,
  keyOutline,
  logOutOutline,
  notificationsOutline,
  paperPlaneOutline,
  peopleCircleOutline,
  peopleOutline,
  personCircleOutline,
  schoolOutline,
  shieldCheckmarkOutline,
  sparklesOutline,
  trendingUpOutline,
} from 'ionicons/icons';
import { AuthService } from './core/auth/auth.service';
import { ReporteService } from './core/services/reporte.service';
import { MENU_COMUN, MENU_POR_ROL } from './shared/menu';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [
    RouterLink,
    RouterLinkActive,
    IonApp,
    IonSplitPane,
    IonMenu,
    IonMenuToggle,
    IonMenuButton,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonContent,
    IonList,
    IonItem,
    IonIcon,
    IonLabel,
    IonRouterOutlet,
  ],
})
export class AppComponent {
  readonly auth = inject(AuthService);
  private readonly reportes = inject(ReporteService);
  private readonly router = inject(Router);

  /** El menú y la barra superior solo aparecen con sesión y perfil completo. */
  readonly conMenu = computed(() => this.auth.autenticado() && this.auth.usuario()!.perfil_completo);
  readonly opciones = computed(() => {
    const usuario = this.auth.usuario();
    return usuario ? [...MENU_POR_ROL[usuario.rol], ...MENU_COMUN] : [];
  });
  readonly noLeidas = signal(0);
  readonly logoVisible = signal(true);

  constructor() {
    addIcons({
      addCircleOutline,
      barChartOutline,
      bookmarkOutline,
      businessOutline,
      chatbubblesOutline,
      checkmarkDoneOutline,
      documentTextOutline,
      folderOpenOutline,
      folderOutline,
      gridOutline,
      keyOutline,
      logOutOutline,
      notificationsOutline,
      paperPlaneOutline,
      peopleCircleOutline,
      peopleOutline,
      personCircleOutline,
      schoolOutline,
      shieldCheckmarkOutline,
      sparklesOutline,
      trendingUpOutline,
    });
    // Contador de la campana: se consulta al iniciar sesión.
    effect(() => {
      if (this.conMenu()) {
        this.reportes.bandeja().subscribe({ next: (b) => this.noLeidas.set(b.no_leidas), error: () => this.noLeidas.set(0) });
      }
    });
  }

  salir() {
    this.auth.salir().subscribe({
      complete: () => this.router.navigateByUrl('/login', { replaceUrl: true }),
      error: () => this.router.navigateByUrl('/login', { replaceUrl: true }),
    });
  }
}
