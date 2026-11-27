import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, finalize, map, tap } from 'rxjs';
import { guardar, leer } from '../almacenamiento';
import { API_BASE_URL } from '../api/api-config';
import { ApiResponse } from '../api/api.models';
import { CompletarPerfilPayload, PerfilAcademicoPayload, Rol, Sesion, Usuario } from '../models/usuario';

const CLAVE_TOKEN = 'banco.token';
const CLAVE_USUARIO = 'banco.usuario';

function usuarioGuardado(): Usuario | null {
  const texto = leer(CLAVE_USUARIO);
  try {
    return texto ? (JSON.parse(texto) as Usuario) : null;
  } catch {
    return null;
  }
}

/** Ruta del panel de inicio de cada rol. */
export const INICIO_POR_ROL: Record<Rol, string> = {
  admin: '/admin',
  alumno: '/alumno',
  docente: '/docente',
  empresa: '/empresa',
  vinculacion: '/vinculacion',
  division: '/division',
  jefe_carrera: '/jefatura',
};

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_BASE_URL);

  readonly token = signal<string | null>(leer(CLAVE_TOKEN));
  readonly usuario = signal<Usuario | null>(usuarioGuardado());
  readonly autenticado = computed(() => this.token() !== null && this.usuario() !== null);
  readonly inicio = computed(() => {
    const u = this.usuario();
    if (!u) return '/login';
    return u.perfil_completo ? INICIO_POR_ROL[u.rol] : '/completar-perfil';
  });

  /** El Administrador tiene todos los permisos. */
  tieneRol(...roles: Rol[]): boolean {
    const usuario = this.usuario();
    return usuario !== null && (usuario.rol === 'admin' || roles.includes(usuario.rol));
  }

  /** Dirección que abre la pantalla de Microsoft; la API regresa a /auth/microsoft. */
  urlMicrosoft(): string {
    return `${this.apiUrl}/auth/microsoft`;
  }

  /** Acceso con contraseña: solo el administrador (o todos en desarrollo, si la API lo permite). */
  login(email: string, password: string): Observable<Usuario> {
    return this.http.post<ApiResponse<Sesion>>(`${this.apiUrl}/auth/login`, { email, password }).pipe(
      map((r) => r.data),
      tap((sesion) => {
        this.fijarToken(sesion.token);
        this.fijarUsuario(sesion.usuario);
      }),
      map((sesion) => sesion.usuario),
    );
  }

  /** Guarda el token que regresó Microsoft y pide los datos del usuario. */
  entrarConToken(token: string): Observable<Usuario> {
    this.fijarToken(token);
    return this.refrescar();
  }

  refrescar(): Observable<Usuario> {
    return this.http.get<ApiResponse<Usuario>>(`${this.apiUrl}/auth/yo`).pipe(
      map((r) => r.data),
      tap((usuario) => this.fijarUsuario(usuario)),
    );
  }

  completarPerfil(payload: CompletarPerfilPayload): Observable<Usuario> {
    return this.http.post<ApiResponse<Usuario>>(`${this.apiUrl}/auth/completar-perfil`, payload).pipe(
      map((r) => r.data),
      tap((usuario) => this.fijarUsuario(usuario)),
    );
  }

  actualizarPerfil(payload: PerfilAcademicoPayload): Observable<Usuario> {
    return this.http.patch<ApiResponse<Usuario>>(`${this.apiUrl}/auth/perfil`, payload).pipe(
      map((r) => r.data),
      tap((usuario) => this.fijarUsuario(usuario)),
    );
  }

  /** Cierra la sesión en el servidor y en el navegador, aunque el servidor no responda. */
  salir(): Observable<void> {
    return this.http.post<ApiResponse<unknown>>(`${this.apiUrl}/auth/salir`, {}).pipe(
      map(() => undefined),
      finalize(() => this.olvidarSesion()),
    );
  }

  olvidarSesion(): void {
    this.token.set(null);
    this.usuario.set(null);
    guardar(CLAVE_TOKEN, null);
    guardar(CLAVE_USUARIO, null);
  }

  private fijarToken(token: string): void {
    this.token.set(token);
    guardar(CLAVE_TOKEN, token);
  }

  private fijarUsuario(usuario: Usuario): void {
    this.usuario.set(usuario);
    guardar(CLAVE_USUARIO, JSON.stringify(usuario));
  }
}
