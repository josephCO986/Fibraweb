# 🔐 Sistema de Autenticación Robusto - Angular 18

Sistema completo de autenticación con Angular 18, JWT, Guards, Interceptores y Formularios Reactivos.

## 📋 Características

### ✅ Funcionalidades Implementadas

- **Sistema de Autenticación JWT**
  - Login con validación de credenciales
  - Almacenamiento seguro de tokens (localStorage)
  - Refresh token automático
  - Logout con limpieza de sesión

- **Protección de Rutas**
  - `authGuard`: Protege rutas que requieren autenticación
  - `noAuthGuard`: Redirige usuarios autenticados (para login/register)
  - `roleGuard`: Verifica roles específicos de usuario

- **Interceptores HTTP**
  - `authInterceptor`: Agrega token JWT a peticiones
  - `errorInterceptor`: Manejo global de errores HTTP
  - `headersInterceptor`: Headers comunes para todas las peticiones

- **Interfaz de Usuario**
  - Login responsive con diseño moderno
  - Dashboard con sidebar y estadísticas
  - Formularios reactivos con validación
  - Animaciones y transiciones suaves

- **Seguridad**
  - Validación de tokens JWT
  - Protección contra XSS
  - Compatible con SSR (Server-Side Rendering)
  - Manejo seguro de errores

## 🚀 Inicio Rápido

### Instalación

```bash
cd c:\Fibraweb\fibraweb-app
npm install
```

### Desarrollo

```bash
npm start
# o
ng serve
```

La aplicación estará disponible en `http://localhost:4200`

### Compilación para Producción

```bash
npm run build
# o
ng build
```

## 🔑 Credenciales Demo

Para probar el sistema sin backend, usa el botón "Probar Demo" en el login.

Credenciales de ejemplo (si conectas un backend):
- Email: `demo@fibraweb.com`
- Password: `demo123`

## 📁 Estructura del Proyecto

```
src/app/
├── core/
│   ├── guards/
│   │   └── auth.guard.ts          # Guards de autenticación
│   ├── interceptors/
│   │   └── auth.interceptor.ts    # Interceptores HTTP
│   ├── models/
│   │   └── user.model.ts          # Interfaces y tipos
│   └── services/
│       └── auth.service.ts        # Servicio de autenticación
├── features/
│   ├── auth/
│   │   └── login/
│   │       ├── login.component.ts
│   │       ├── login.component.html
│   │       └── login.component.scss
│   └── dashboard/
│       ├── dashboard.component.ts
│       ├── dashboard.component.html
│       └── dashboard.component.scss
├── app.component.ts
├── app.config.ts                  # Configuración de la app
└── app.routes.ts                  # Rutas de la aplicación
```

## 🔧 Configuración

### Conectar con tu Backend

Edita `src/app/core/services/auth.service.ts`:

```typescript
private readonly API_URL = 'https://tu-api.com/api'; // Cambiar por tu API
```

### Endpoints del Backend

El servicio espera los siguientes endpoints:

- `POST /api/auth/login` - Login de usuario
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/refresh` - Refrescar token
- `GET /api/auth/validate` - Validar token actual

### Formato de Respuesta Esperado

```typescript
// Login/Register Response
{
  "user": {
    "id": "string",
    "email": "string",
    "name": "string",
    "role": "string"
  },
  "token": "string",
  "refreshToken": "string"
}
```

## 🛡️ Guards Disponibles

### authGuard

Protege rutas que requieren autenticación:

```typescript
{
  path: 'dashboard',
  component: DashboardComponent,
  canActivate: [authGuard]
}
```

### noAuthGuard

Redirige usuarios autenticados (útil para login/register):

```typescript
{
  path: 'login',
  component: LoginComponent,
  canActivate: [noAuthGuard]
}
```

### roleGuard

Verifica roles específicos:

```typescript
{
  path: 'admin',
  component: AdminComponent,
  canActivate: [roleGuard(['admin', 'superadmin'])]
}
```

## 📡 Uso del Auth Service

### Login

```typescript
this.authService.login({ email, password }).subscribe({
  next: (response) => {
    console.log('Login exitoso', response);
    this.router.navigate(['/dashboard']);
  },
  error: (error) => {
    console.error('Error en login', error);
  }
});
```

### Logout

```typescript
this.authService.logout();
```

### Verificar Autenticación

```typescript
if (this.authService.isAuthenticated()) {
  console.log('Usuario autenticado');
}
```

### Obtener Usuario Actual

```typescript
const user = this.authService.getCurrentUser();
console.log(user.name, user.email);
```

### Observable del Estado de Autenticación

```typescript
this.authService.authState$.subscribe(state => {
  console.log('Usuario:', state.user);
  console.log('Autenticado:', state.isAuthenticated);
  console.log('Token:', state.token);
});
```

## 🎨 Componentes

### Login Component

- Formulario reactivo con validaciones
- Toggle de visibilidad de contraseña
- Mensajes de error específicos
- Modo demo para pruebas
- Diseño responsive

### Dashboard Component

- Sidebar con navegación
- Header con información del usuario
- Tarjetas de estadísticas
- Diseño responsive con animaciones

## 🔐 Seguridad

### Tokens JWT

Los tokens se almacenan en `localStorage` y se verifican automáticamente:

- Validación de expiración
- Decodificación segura
- Refresh automático cuando expiran

### Interceptores

Todos los interceptores están configurados en `app.config.ts`:

```typescript
provideHttpClient(
  withFetch(),
  withInterceptors([headersInterceptor, authInterceptor, errorInterceptor])
)
```

### SSR Compatible

El servicio verifica si está en el navegador antes de acceder a `localStorage`:

```typescript
private isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
}
```

## 📱 Responsive Design

- Mobile-first approach
- Breakpoints configurados
- Sidebar adaptativo
- Diseño optimizado para tablets y móviles

## 🧪 Testing

Para ejecutar las pruebas:

```bash
npm test
```

Para pruebas e2e:

```bash
npm run e2e
```

## 🚀 Despliegue

### Build de Producción

```bash
npm run build
```

Los archivos compilados estarán en `dist/fibraweb-app/browser`

### Variables de Entorno

Crea archivos `environment.ts` para diferentes entornos:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api'
};
```

## 📚 Recursos Adicionales

- [Angular Documentation](https://angular.dev)
- [Angular Router](https://angular.dev/guide/routing)
- [Reactive Forms](https://angular.dev/guide/forms/reactive-forms)
- [HTTP Client](https://angular.dev/guide/http)

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT.

## ✨ Características Futuras

- [ ] Registro de usuarios
- [ ] Recuperación de contraseña
- [ ] Verificación de email
- [ ] Autenticación de dos factores (2FA)
- [ ] OAuth (Google, Facebook, etc.)
- [ ] Gestión de permisos granular
- [ ] Historial de sesiones
- [ ] Notificaciones push

## 🐛 Problemas Conocidos

Ninguno por el momento.

## 💬 Soporte

Para soporte, abre un issue en el repositorio o contacta al equipo de desarrollo.

---

Desarrollado con ❤️ usando Angular 18
