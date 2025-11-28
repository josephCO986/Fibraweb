# Integración con API Backend

## Configuración Completada

Se ha integrado la aplicación Angular con tu API de Swagger en `http://localhost:5251/api`

### Cambios Realizados

1. **AuthService actualizado** (`src/app/core/services/auth.service.ts`):
   - Usa `environment.apiUrl` para la URL base
   - Endpoint de login: `POST /api/Auth/login`
   - Manejo de errores mejorado con mensajes específicos

2. **Modelo de datos actualizado** (`src/app/core/models/user.model.ts`):
   - `LoginRequest` ahora usa: `code`, `password`, `estado_id`
   - Compatible con tu API

3. **Componente de Login actualizado** (`src/app/features/auth/login/login.component.ts` y `.html`):
   - Formulario con campos: código de usuario, contraseña, estado
   - Valores por defecto de prueba: 
     - code: "jcabrera"
     - password: "72792671"
     - estado_id: "01"

4. **Proxy configurado** (`proxy.conf.json`):
   - Redirige `/api` a `http://localhost:5251`
   - Evita problemas de CORS en desarrollo

5. **Scripts actualizados** (`package.json`):
   - `npm start` ahora usa el proxy automáticamente

## Cómo Usar

### 1. Asegúrate de que tu API esté corriendo

Verifica que tu API backend esté ejecutándose en `http://localhost:5251/api`

### 2. Reinicia el servidor de Angular

```powershell
# En la terminal de VS Code (Ctrl+Ñ)
cd C:\Fibraweb\fibraweb-app

# Detén el servidor actual (Ctrl+C)

# Inicia con el proxy configurado
npm start
```

### 3. Prueba el Login

Abre `http://localhost:4200` y usa las credenciales:
- **Código**: jcabrera
- **Contraseña**: 72792671
- **Estado**: 01

## Formato de la Respuesta Esperada

Tu API debe responder con este formato en el endpoint `POST /api/Auth/login`:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "refresh_token_aqui",
  "user": {
    "id": "123",
    "email": "usuario@ejemplo.com",
    "name": "Nombre Usuario",
    "code": "jcabrera",
    "role": "admin"
  }
}
```

## Solución de Problemas

### Error: "No se puede conectar con el servidor"

**Causa**: La API no está ejecutándose o está en otro puerto

**Solución**: 
1. Verifica que tu API esté corriendo en `http://localhost:5251`
2. Si tu API usa otro puerto, actualiza `proxy.conf.json`:
   ```json
   {
     "/api": {
       "target": "http://localhost:TU_PUERTO",
       "secure": false,
       "changeOrigin": true
     }
   }
   ```

### Error 401: "Credenciales inválidas"

**Causa**: Las credenciales son incorrectas o el formato del request no es el esperado

**Solución**:
1. Verifica que las credenciales sean correctas en tu base de datos
2. Revisa los logs de tu API para ver qué está recibiendo
3. Asegúrate de que tu API espera exactamente: `{ code, password, estado_id }`

### Error CORS

**Causa**: El proxy no está configurado correctamente

**Solución**:
1. Reinicia el servidor con `npm start`
2. Verifica que `proxy.conf.json` existe en la raíz del proyecto
3. Alternativamente, configura CORS en tu API backend:
   ```csharp
   // En tu Startup.cs o Program.cs
   builder.Services.AddCors(options =>
   {
       options.AddPolicy("AllowAngular",
           policy => policy
               .WithOrigins("http://localhost:4200")
               .AllowAnyMethod()
               .AllowAnyHeader());
   });
   ```

### La respuesta de la API no tiene el formato correcto

Si tu API devuelve un formato diferente, actualiza `auth.service.ts`:

```typescript
// Ejemplo si tu API devuelve algo diferente
login(credentials: LoginRequest): Observable<LoginResponse> {
  return this.http.post<any>(`${this.API_URL}/Auth/login`, credentials)
    .pipe(
      map(response => {
        // Transforma la respuesta de tu API al formato esperado
        return {
          token: response.accessToken,  // Si tu API usa "accessToken"
          user: {
            id: response.userId,
            email: response.email,
            name: response.fullName,
            code: response.code,
            role: response.roleName
          }
        };
      }),
      tap(response => {
        this.setSession(response);
      }),
      catchError(this.handleError)
    );
}
```

## Variables de Entorno

Para producción, actualiza `src/environments/environment.prod.ts`:

```typescript
export const environment = {
  production: true,
  apiUrl: 'https://tu-api-produccion.com/api',
  // ... resto de configuración
};
```

## Próximos Pasos

1. ✅ Integración de API completada
2. ⏳ Probar login con API real
3. ⏳ Implementar registro de usuarios (si es necesario)
4. ⏳ Implementar recuperación de contraseña
5. ⏳ Agregar más páginas al dashboard

## Comandos Útiles

```powershell
# Iniciar servidor con proxy
npm start

# Ver logs detallados del proxy
npm start -- --verbose

# Compilar para producción
npm run build:prod
```
