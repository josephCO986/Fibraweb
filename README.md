# 🔐 Fibraweb - Sistema de Autenticación Robusto

[![Angular](https://img.shields.io/badge/Angular-18-red.svg)](https://angular.io/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue.svg)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Sistema completo de autenticación desarrollado con Angular 18, JWT, Guards, Interceptores y Formularios Reactivos.

## ✨ Características

- ✅ **Autenticación JWT** - Login seguro con JSON Web Tokens
- ✅ **Guards de Protección** - Rutas protegidas con authGuard, noAuthGuard y roleGuard
- ✅ **Interceptores HTTP** - Gestión automática de tokens y errores
- ✅ **Formularios Reactivos** - Validación completa con Angular Forms
- ✅ **Diseño Responsive** - Compatible con móviles, tablets y desktop
- ✅ **SSR Compatible** - Listo para Server-Side Rendering
- ✅ **TypeScript Strict** - Tipado fuerte para mayor seguridad
- ✅ **Lazy Loading** - Carga bajo demanda de componentes

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+ 
- npm 9+
- Angular CLI 18+

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tuusuario/fibraweb-app.git
cd fibraweb-app

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm start
```

La aplicación estará disponible en `http://localhost:4200/`

## 🎯 Uso Rápido

### Login Demo

1. Abre tu navegador en `http://localhost:4200/`
2. Haz clic en **"Probar Demo"** para acceder sin backend
3. Serás redirigido al dashboard automáticamente

### Con Backend Real

Configura la URL de tu API en `src/app/core/services/auth.service.ts`:

```typescript
private readonly API_URL = 'https://tu-api.com/api';
```

## 📁 Estructura del Proyecto

```
src/app/
├── core/                           # Módulo núcleo
│   ├── guards/
│   │   └── auth.guard.ts          # Guards de autenticación
│   ├── interceptors/
│   │   └── auth.interceptor.ts    # Interceptores HTTP
│   ├── models/
│   │   └── user.model.ts          # Modelos TypeScript
│   └── services/
│       └── auth.service.ts        # Servicio de autenticación
├── features/                       # Módulos de características
│   ├── auth/
│   │   └── login/                 # Componente de login
│   ├── dashboard/                 # Dashboard principal
│   └── unauthorized/              # Página de no autorizado
├── app.component.ts               # Componente raíz
├── app.config.ts                  # Configuración de la app
├── app.routes.ts                  # Rutas de la aplicación
└── styles.scss                    # Estilos globales
```

## 📚 Documentación

- **[QUICK_START.md](QUICK_START.md)** - Guía de inicio rápido
- **[AUTHENTICATION_GUIDE.md](AUTHENTICATION_GUIDE.md)** - Guía completa de autenticación
- **[USAGE_EXAMPLES.md](USAGE_EXAMPLES.md)** - Ejemplos de uso del código
- **[BACKEND_API_SPEC.md](BACKEND_API_SPEC.md)** - Especificación de la API backend

## 🛠️ Scripts Disponibles

```bash
# Desarrollo
npm start              # Inicia el servidor de desarrollo
npm run dev            # Inicia y abre en el navegador
npm run watch          # Build en modo watch

# Producción
npm run build          # Build de producción
npm run build:prod     # Build optimizado

# Testing
npm test               # Ejecuta tests
npm run test:headless  # Tests sin interfaz gráfica

# SSR
npm run serve:ssr      # Ejecuta la app con SSR
```

## 🔒 Seguridad

### Características de Seguridad Implementadas

- ✅ Tokens JWT con expiración
- ✅ Refresh tokens para sesiones largas
- ✅ Validación de formularios en cliente
- ✅ Protección XSS
- ✅ Guards para protección de rutas
- ✅ Interceptores para manejo de tokens
- ✅ Compatible con SSR (no usa window/localStorage directamente)

### Recomendaciones

1. **Nunca** almacenes información sensible en localStorage
2. Siempre valida en el **backend** además del frontend
3. Usa HTTPS en producción
4. Configura CORS correctamente en tu backend
5. Rota las claves JWT regularmente

## 🎨 Personalización

### Cambiar Colores

Edita `src/app/features/auth/login/login.component.scss` y busca:

```scss
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
```

### Cambiar Logo

Agrega tu logo en el componente de login:

```html
<div class="login-header">
  <img src="assets/logo.png" alt="Logo">
  <h1>Tu Empresa</h1>
</div>
```

## 🌐 Conectar con Backend

### Endpoints Requeridos

Tu backend debe implementar:

- `POST /api/auth/login` - Autenticar usuario
- `POST /api/auth/register` - Registrar usuario
- `POST /api/auth/refresh` - Refrescar token
- `GET /api/auth/validate` - Validar token

Ver especificación completa en [BACKEND_API_SPEC.md](BACKEND_API_SPEC.md)

### Ejemplo de Respuesta de Login

```json
{
  "user": {
    "id": "123",
    "email": "usuario@ejemplo.com",
    "name": "Juan Pérez",
    "role": "admin"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "refresh_token_aqui"
}
```

## 🧪 Testing

```bash
# Ejecutar todos los tests
npm test

# Tests sin interfaz gráfica (CI/CD)
npm run test:headless

# Coverage
npm test -- --code-coverage
```

## 📦 Build para Producción

```bash
# Build de producción
npm run build:prod

# Los archivos estarán en dist/fibraweb-app/browser
```

### Despliegue

Puedes desplegar en:

- **Netlify**: Arrastra la carpeta `dist/fibraweb-app/browser`
- **Vercel**: Conecta tu repositorio Git
- **Firebase Hosting**: `firebase deploy`
- **AWS S3 + CloudFront**: Sube los archivos de dist/

## 🤝 Contribuir

Las contribuciones son bienvenidas!

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

## 👥 Autores

- **Tu Nombre** - *Trabajo Inicial* - [TuGitHub](https://github.com/tuusuario)

## 🙏 Agradecimientos

- Angular Team por el increíble framework
- Comunidad de Angular en español
- Todos los contributors

## 📞 Soporte

- 📧 Email: soporte@fibraweb.com
- 🐛 Issues: [GitHub Issues](https://github.com/tuusuario/fibraweb-app/issues)
- 💬 Discusiones: [GitHub Discussions](https://github.com/tuusuario/fibraweb-app/discussions)

## 🗺️ Roadmap

- [x] Sistema de autenticación básico
- [x] Login con JWT
- [x] Guards y protección de rutas
- [x] Dashboard responsive
- [ ] Registro de usuarios
- [ ] Recuperación de contraseña
- [ ] Verificación de email
- [ ] Autenticación de dos factores (2FA)
- [ ] OAuth (Google, Facebook)
- [ ] Perfil de usuario editable
- [ ] Gestión de permisos avanzada

## ⚡ Performance

- ✅ Lazy Loading de componentes
- ✅ OnPush Change Detection
- ✅ Standalone Components
- ✅ Tree-shakeable services
- ✅ Optimización de bundles

## 🌍 Navegadores Soportados

- Chrome (últimas 2 versiones)
- Firefox (últimas 2 versiones)
- Safari (últimas 2 versiones)
- Edge (últimas 2 versiones)

---

**Desarrollado con ❤️ usando Angular 18**

**⭐ Si te gusta este proyecto, dale una estrella en GitHub!**
