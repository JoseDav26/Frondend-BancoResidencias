# Banco Digital de Proyectos de Residencia Profesional · Aplicación web

Aplicación web y móvil del **Banco Digital de Proyectos de Residencia Profesional** del **Instituto Tecnológico de Salina Cruz (ITSAL)**, desarrollada para la Problemática #1 del **DISRUPTIC Hackathon 2026**.

Consume la API del repositorio [Backend-BancoResidencias](https://github.com/JoseDav26/Backend-BancoResidencias). La aplicación no decide qué puede ver cada usuario: lo decide la API.

---

## Pantallas

- **Inicio de sesión** con Microsoft (Outlook o Microsoft 365) y acceso de administrador con contraseña.
- **«Completa tu perfil»** para el alumno en su primer ingreso: carrera, semestre, conocimientos e intereses.
- **Tablero de cada rol**, con su propio menú lateral.
- **Banco de proyectos** con búsqueda, filtros y el **candado de carrera**: muestra con qué carreras filtra el servidor y no se puede quitar.
- **Formulario de proyecto** del docente (área escrita) y de la empresa (área de una lista), con varias carreras y de 1 a 5 alumnos.
- **Detalle del proyecto:** ficha completa, PDF, QR, documentos, historial y los botones que el rol puede usar en ese estado.
- **Alumno:** recomendados con afinidad, proyectos guardados y mis postulaciones.
- **Revisión** de Vinculación, validación de División y revisión académica.
- **Registros** de personal, docentes, empresas y alumnos.
- **Asignación sugerida**, **tendencias** e **indicadores** con descarga en Excel y PDF.
- **Notificaciones**, **asistente de IA** y **mi cuenta**.
- **Verificación pública** del código QR de la ficha.

## Tecnologías

- Ionic 9 y Angular 22 (componentes independientes y señales)
- TypeScript
- Diseño: barra lateral azul marino, tarjetas blancas y tipografía Inter
- Publicación: Cloudflare Workers, o túneles rápidos de Cloudflare para demostraciones

---

## Instalación

### Requisitos
- Node.js 22 LTS o superior.
- La API corriendo en `http://127.0.0.1:8000`. Vea el repositorio del backend.

### Pasos

```bash
git clone https://github.com/JoseDav26/Frondend-BancoResidencias.git
cd Frondend-BancoResidencias
npm install
npm start
```

Abra `http://localhost:4200`.

En el `.env` de la API, `FRONTEND_URL` debe ser `http://localhost:4200`; si no coincide, el navegador bloquea las solicitudes (CORS).

### Dirección de la API

| Archivo | Uso |
|---|---|
| `src/environments/environment.ts` | Desarrollo: `http://127.0.0.1:8000/api` |
| `src/environments/environment.prod.ts` | Versión compilada: dirección pública de la API |

### Compilar y publicar

```bash
npx ng build                    # genera la carpeta www
npx serve -s www -l 4200        # sirve la versión compilada localmente
npm run deploy                  # compila y publica en Cloudflare Workers (requiere wrangler.jsonc configurado)
```

Para una demostración desde una computadora con Windows, sin servidor ni dominio:

```bash
cloudflared tunnel --url http://127.0.0.1:8000     # túnel de la API
cloudflared tunnel --url http://localhost:4200     # túnel de la aplicación
```

Ponga la dirección del túnel de la API en `environment.prod.ts` antes de `npx ng build`, y la de la aplicación en `FRONTEND_URL` del `.env` de la API. Las direcciones de los túneles rápidos cambian cada vez que se inician.

---

## Cómo entrar

En desarrollo, con `LOGIN_CON_CONTRASENA=true` en la API, pulse **«Acceso de administrador»** y use cualquiera de las cuentas de prueba del repositorio del backend. Con `MICROSOFT_SIMULADO=true`, el botón **«Iniciar sesión con Microsoft»** abre un simulador que solo pide el correo.

## Estructura

```
src/app/
├── core/api           conexión con la API, errores y paginación
├── core/auth          sesión, token, guardias e interceptor
├── core/models        tipos de datos de la API
├── core/services      un servicio por recurso
├── core/forms         validadores y errores del servidor
├── shared             menú, tarjeta de proyecto, candado de carrera y más
├── auth               inicio de sesión, regreso de Microsoft, completar perfil
├── inicio, banco, proyectos, alumno, registros
└── empresa, inteligencia, indicadores, notificaciones,
    verificar, asistente, cuenta, admin
src/assets/logo-itsal.png
src/theme/variables.scss   colores y tipografía
src/global.scss            estilos comunes
```

---

Proyecto desarrollado para el **DISRUPTIC Hackathon 2026** · Instituto Tecnológico de Salina Cruz · Tecnológico Nacional de México.
