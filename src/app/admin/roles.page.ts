import { Component } from '@angular/core';
import { IonContent } from '@ionic/angular';

interface Permiso {
  accion: string;
  roles: Record<string, string>;
}

const ROLES = ['Admin', 'Alumno', 'Docente', 'Empresa', 'Vinculación', 'División', 'Jefatura'];

/** Matriz de lo que hace cada rol. Es informativa: las reglas viven en el servidor (Permisos y scopeVisiblePara). */
const MATRIZ: Permiso[] = [
  { accion: 'Iniciar sesión', roles: { Admin: 'Contraseña', Alumno: 'Microsoft', Docente: 'Microsoft', Empresa: 'Microsoft', Vinculación: 'Microsoft', División: 'Microsoft', Jefatura: 'Microsoft' } },
  { accion: 'Ver el banco', roles: { Admin: 'Todo', Alumno: 'Su carrera', Docente: 'Su carrera', Empresa: 'Sus proyectos', Vinculación: 'Todo', División: 'Todo', Jefatura: 'Sus carreras' } },
  { accion: 'Registrar proyectos', roles: { Admin: '✓', Docente: 'Internos', Empresa: 'Externos' } },
  { accion: 'Revisar proyectos externos', roles: { Admin: '✓', Vinculación: '✓' } },
  { accion: 'Validar en División', roles: { Admin: '✓', División: '✓' } },
  { accion: 'Aprobar en academia', roles: { Admin: '✓', Jefatura: 'Sus carreras' } },
  { accion: 'Postularse y guardar', roles: { Alumno: '✓' } },
  { accion: 'Asignar alumnos', roles: { Admin: '✓', Jefatura: 'Sus carreras' } },
  { accion: 'Asignación sugerida', roles: { Admin: '✓', Jefatura: '✓' } },
  { accion: 'Indicadores y tendencias', roles: { Admin: '✓', Vinculación: '✓', División: '✓', Jefatura: 'Sus carreras' } },
  { accion: 'Registrar docentes y personal', roles: { Admin: '✓' } },
  { accion: 'Registrar empresas', roles: { Admin: '✓', Vinculación: '✓' } },
  { accion: 'Asistente de IA', roles: { Admin: '✓', Alumno: '✓', Docente: '✓', Empresa: '✓', Vinculación: '✓', División: '✓', Jefatura: '✓' } },
];

@Component({
  selector: 'app-roles',
  imports: [IonContent],
  template: `
    <ion-content>
      <div class="app-container">
        <p class="app-migas">Administrador / Roles y permisos</p>
        <h1 class="app-page-title">Roles y permisos</h1>
        <p class="app-aviso">Alumnos y docentes tienen una sola carrera. La jefatura puede tener dos o más. El filtro por carrera lo aplica el servidor y no se puede quitar.</p>
        <div class="app-card app-seccion" style="padding: 0; overflow-x: auto">
          <table class="app-tabla">
            <thead>
              <tr>
                <th>Acción</th>
                @for (r of roles; track r) {
                  <th>{{ r }}</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (p of matriz; track p.accion) {
                <tr style="cursor: default">
                  <td>{{ p.accion }}</td>
                  @for (r of roles; track r) {
                    <td>{{ p.roles[r] ?? '—' }}</td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </ion-content>
  `,
})
export class RolesPage {
  readonly roles = ROLES;
  readonly matriz = MATRIZ;
}
