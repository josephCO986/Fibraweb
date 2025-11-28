# 💡 Ejemplos de Uso - Sistema de Autenticación

Ejemplos prácticos de cómo usar el sistema de autenticación en tu aplicación Angular.

## 📚 Tabla de Contenidos

1. [Uso Básico del AuthService](#uso-básico-del-authservice)
2. [Protección de Rutas](#protección-de-rutas)
3. [Uso en Componentes](#uso-en-componentes)
4. [Uso en Templates](#uso-en-templates)
5. [Interceptores Personalizados](#interceptores-personalizados)
6. [Manejo de Errores](#manejo-de-errores)
7. [Casos de Uso Avanzados](#casos-de-uso-avanzados)

---

## Uso Básico del AuthService

### Login

```typescript
import { Component, inject } from '@angular/core';
import { AuthService } from './core/services/auth.service';
import { Router } from '@angular/router';

export class MyComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  login() {
    const credentials = {
      email: 'usuario@ejemplo.com',
      password: 'miPassword123'
    };

    this.authService.login(credentials).subscribe({
      next: (response) => {
        console.log('Login exitoso:', response.user);
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.error('Error de login:', error.message);
        alert('Credenciales inválidas');
      }
    });
  }
}
```

### Logout

```typescript
logout() {
  if (confirm('¿Estás seguro de cerrar sesión?')) {
    this.authService.logout();
    // Ya redirige automáticamente a /login
  }
}
```

### Verificar Autenticación

```typescript
ngOnInit() {
  if (this.authService.isAuthenticated()) {
    console.log('Usuario autenticado');
    const user = this.authService.getCurrentUser();
    console.log('Nombre:', user?.name);
  } else {
    console.log('Usuario no autenticado');
  }
}
```

### Suscribirse al Estado de Autenticación

```typescript
export class HeaderComponent implements OnInit {
  private authService = inject(AuthService);
  
  isLoggedIn = false;
  userName = '';

  ngOnInit() {
    this.authService.authState$.subscribe(state => {
      this.isLoggedIn = state.isAuthenticated;
      this.userName = state.user?.name || '';
    });
  }
}
```

---

## Protección de Rutas

### Ruta Protegida Básica

```typescript
// app.routes.ts
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'perfil',
    loadComponent: () => import('./perfil/perfil.component'),
    canActivate: [authGuard]
  }
];
```

### Redirigir Usuarios Autenticados

```typescript
import { noAuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'registro',
    loadComponent: () => import('./registro/registro.component'),
    canActivate: [noAuthGuard] // Redirige a /dashboard si ya está autenticado
  }
];
```

### Protección por Roles

```typescript
import { roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin.component'),
    canActivate: [roleGuard(['admin', 'superadmin'])]
  },
  {
    path: 'editor',
    loadComponent: () => import('./editor/editor.component'),
    canActivate: [roleGuard(['editor', 'admin'])]
  }
];
```

### Proteger Módulos Completos

```typescript
export const routes: Routes = [
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['admin'])],
    children: [
      { path: 'usuarios', loadComponent: () => import('./usuarios.component') },
      { path: 'reportes', loadComponent: () => import('./reportes.component') },
      { path: 'settings', loadComponent: () => import('./settings.component') }
    ]
  }
];
```

---

## Uso en Componentes

### Obtener Información del Usuario

```typescript
export class PerfilComponent implements OnInit {
  private authService = inject(AuthService);
  
  usuario: User | null = null;

  ngOnInit() {
    this.usuario = this.authService.getCurrentUser();
    console.log('Email del usuario:', this.usuario?.email);
    console.log('Rol del usuario:', this.usuario?.role);
  }
}
```

### Verificar Permisos

```typescript
export class DocumentoComponent {
  private authService = inject(AuthService);

  puedeEditar(): boolean {
    const user = this.authService.getCurrentUser();
    return user?.role === 'admin' || user?.role === 'editor';
  }

  puedeEliminar(): boolean {
    const user = this.authService.getCurrentUser();
    return user?.role === 'admin';
  }

  eliminarDocumento() {
    if (this.puedeEliminar()) {
      // Lógica para eliminar
    } else {
      alert('No tienes permisos para eliminar');
    }
  }
}
```

### Registro de Usuarios

```typescript
export class RegistroComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  registrar(formData: any) {
    const userData = {
      email: formData.email,
      password: formData.password,
      name: formData.name
    };

    this.authService.register(userData).subscribe({
      next: (response) => {
        console.log('Registro exitoso:', response);
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        console.error('Error en registro:', error);
      }
    });
  }
}
```

---

## Uso en Templates

### Mostrar/Ocultar según Autenticación

```html
<!-- Con Observable directo -->
<div *ngIf="authService.authState$ | async as authState">
  <div *ngIf="authState.isAuthenticated">
    <p>Bienvenido, {{ authState.user?.name }}</p>
    <button (click)="logout()">Cerrar Sesión</button>
  </div>
  
  <div *ngIf="!authState.isAuthenticated">
    <a routerLink="/login">Iniciar Sesión</a>
  </div>
</div>

<!-- Con propiedad del componente -->
<div *ngIf="isLoggedIn">
  <p>Contenido para usuarios autenticados</p>
</div>
```

### Mostrar según Roles

```html
<div *ngIf="isAdmin()">
  <button (click)="eliminarUsuario()">Eliminar Usuario</button>
</div>

<div *ngIf="isEditor() || isAdmin()">
  <button (click)="editarContenido()">Editar</button>
</div>
```

```typescript
// Componente
isAdmin(): boolean {
  return this.authService.getCurrentUser()?.role === 'admin';
}

isEditor(): boolean {
  return this.authService.getCurrentUser()?.role === 'editor';
}
```

### Navbar con Autenticación

```html
<nav class="navbar">
  <div class="nav-left">
    <a routerLink="/">Home</a>
  </div>
  
  <div class="nav-right" *ngIf="authService.authState$ | async as auth">
    <ng-container *ngIf="auth.isAuthenticated; else loginLinks">
      <span>{{ auth.user?.name }}</span>
      <a routerLink="/perfil">Perfil</a>
      <button (click)="logout()">Salir</button>
    </ng-container>
    
    <ng-template #loginLinks>
      <a routerLink="/login">Iniciar Sesión</a>
      <a routerLink="/registro">Registrarse</a>
    </ng-template>
  </div>
</nav>
```

---

## Interceptores Personalizados

### Agregar Headers Personalizados

```typescript
// custom-headers.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';

export const customHeadersInterceptor: HttpInterceptorFn = (req, next) => {
  const modifiedReq = req.clone({
    setHeaders: {
      'X-Custom-Header': 'MiValor',
      'X-App-Version': '1.0.0'
    }
  });

  return next(modifiedReq);
};
```

### Logging de Peticiones

```typescript
// logging.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs/operators';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const started = Date.now();
  
  return next(req).pipe(
    tap({
      next: (event) => {
        const elapsed = Date.now() - started;
        console.log(`${req.method} ${req.url} completado en ${elapsed}ms`);
      },
      error: (error) => {
        const elapsed = Date.now() - started;
        console.error(`${req.method} ${req.url} falló después de ${elapsed}ms:`, error);
      }
    })
  );
};
```

### Configurar en app.config.ts

```typescript
import { customHeadersInterceptor } from './interceptors/custom-headers.interceptor';
import { loggingInterceptor } from './interceptors/logging.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(
      withFetch(),
      withInterceptors([
        headersInterceptor,
        authInterceptor,
        loggingInterceptor,
        customHeadersInterceptor,
        errorInterceptor
      ])
    )
  ]
};
```

---

## Manejo de Errores

### Manejar Errores de Login

```typescript
login() {
  this.authService.login(credentials).subscribe({
    error: (error) => {
      // Error específico por código
      if (error.message.includes('401')) {
        this.errorMessage = 'Credenciales incorrectas';
      } else if (error.message.includes('500')) {
        this.errorMessage = 'Error del servidor, intenta más tarde';
      } else {
        this.errorMessage = 'Error desconocido';
      }
    }
  });
}
```

### Toast/Notificaciones de Errores

```typescript
export class NotificationService {
  showError(message: string) {
    // Implementar con tu librería de notificaciones favorita
    alert(`Error: ${message}`);
  }

  showSuccess(message: string) {
    alert(`Éxito: ${message}`);
  }
}

// En tu componente
login() {
  this.authService.login(credentials).subscribe({
    next: () => {
      this.notificationService.showSuccess('Login exitoso');
    },
    error: (error) => {
      this.notificationService.showError(error.message);
    }
  });
}
```

---

## Casos de Uso Avanzados

### Refresh Token Manual

```typescript
refreshUserToken() {
  this.authService.refreshToken().subscribe({
    next: () => {
      console.log('Token refrescado exitosamente');
    },
    error: () => {
      console.log('Error al refrescar token, cerrando sesión...');
      this.authService.logout();
    }
  });
}
```

### Validar Token al Cargar la App

```typescript
// app.component.ts
export class AppComponent implements OnInit {
  private authService = inject(AuthService);

  ngOnInit() {
    if (this.authService.isAuthenticated()) {
      this.authService.validateToken().subscribe({
        next: (isValid) => {
          if (!isValid) {
            this.authService.logout();
          }
        },
        error: () => {
          this.authService.logout();
        }
      });
    }
  }
}
```

### Remember Me (Recordarme)

```typescript
// Modificar auth.service.ts para agregar:
login(credentials: LoginRequest, rememberMe: boolean = false): Observable<LoginResponse> {
  return this.http.post<LoginResponse>(`${this.API_URL}/auth/login`, {
    ...credentials,
    rememberMe
  }).pipe(
    tap(response => {
      this.setSession(response, rememberMe);
    })
  );
}

private setSession(authResult: LoginResponse, rememberMe: boolean): void {
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem(this.TOKEN_KEY, authResult.token);
  // ... resto del código
}
```

### Guards con Lógica Compleja

```typescript
// admin-access.guard.ts
export const adminAccessGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  const user = authService.getCurrentUser();
  
  // Verificar múltiples condiciones
  if (!user) {
    router.navigate(['/login']);
    return false;
  }
  
  if (user.role !== 'admin') {
    router.navigate(['/unauthorized']);
    return false;
  }
  
  // Verificar si la cuenta está activa
  if (!user.isActive) {
    router.navigate(['/cuenta-desactivada']);
    return false;
  }
  
  return true;
};
```

### Servicio de Permisos

```typescript
// permissions.service.ts
@Injectable({ providedIn: 'root' })
export class PermissionsService {
  private authService = inject(AuthService);

  hasPermission(permission: string): boolean {
    const user = this.authService.getCurrentUser();
    return user?.permissions?.includes(permission) || false;
  }

  hasAnyPermission(permissions: string[]): boolean {
    return permissions.some(p => this.hasPermission(p));
  }

  hasAllPermissions(permissions: string[]): boolean {
    return permissions.every(p => this.hasPermission(p));
  }
}

// Uso en componente
canEdit = this.permissionsService.hasPermission('documents.edit');
canDelete = this.permissionsService.hasPermission('documents.delete');
```

---

## 🎯 Tips y Best Practices

### 1. Siempre Manejar Errores

```typescript
// ❌ MAL
this.authService.login(credentials).subscribe();

// ✅ BIEN
this.authService.login(credentials).subscribe({
  next: (response) => { /* ... */ },
  error: (error) => { /* ... */ }
});
```

### 2. Unsuscribirse de Observables

```typescript
// Usando async pipe (se unsuscribe automáticamente)
<div *ngIf="authService.authState$ | async as auth">
  {{ auth.user?.name }}
</div>

// O usando takeUntilDestroyed en Angular 16+
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

constructor() {
  this.authService.authState$
    .pipe(takeUntilDestroyed())
    .subscribe(state => {
      // ...
    });
}
```

### 3. No Almacenar Información Sensible

```typescript
// ❌ MAL - No guardar passwords en localStorage
localStorage.setItem('password', password);

// ✅ BIEN - Solo guardar tokens
localStorage.setItem('auth_token', token);
```

### 4. Validar en Frontend Y Backend

```typescript
// Frontend valida UX
if (!this.isAdmin()) {
  alert('No tienes permisos');
  return;
}

// Backend SIEMPRE valida seguridad
// El guard y el interceptor agregan el token
// El backend verifica el token y permisos
```

---

¡Estos ejemplos te ayudarán a implementar autenticación en cualquier parte de tu aplicación! 🚀
