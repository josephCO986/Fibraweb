# API de Navegación - Configuración Completa

## 📋 Resumen

La API de navegación gestiona la estructura de menús, submenús y rutas de la aplicación Fibraweb.

## 🔗 Endpoints Base

```
Base URL: /api/Navigation
```

## 📍 Endpoints Disponibles

### 🌳 Estructura Completa (Tree)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/Navigation/menus/tree` | **Obtener estructura completa** de menús con submenús y formularios anidados |

**Respuesta de Tree:**
```json
[
  {
    "id_Menu": 1,
    "nombre": "Inventario",
    "icono": "box",
    "nOrden": 1,
    "submenus": [
      {
        "id_Submenu": 1,
        "nombre": "Movimientos",
        "icono": "arrows",
        "nOrden": 1,
        "formularios": [
          {
            "id_formulario": 1,
            "nombre": "Transferencias",
            "ruta": "/inventario/transferencias",
            "icono": "swap",
            "nOrden": 1
          }
        ]
      }
    ],
    "formularios": []
  }
]
```

### Menús

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/Navigation/menus/tree` | Obtener todos los menús (con estructura completa) |
| GET | `/api/Menus/{id}` | Obtener menú por ID |
| POST | `/api/Navigation/menus` | Crear nuevo menú |
| PUT | `/api/Menus/{id}` | Actualizar menú |
| DELETE | `/api/Menus/{id}` | Eliminar menú |

**Estructura de datos (Menú):**
```json
{
  "nombre": "string",
  "icono": "string",
  "nOrden": 0
}
```

**Respuesta:**
```json
{
  "id_Menu": 1,
  "nombre": "Inventario",
  "icono": "box",
  "nOrden": 1
}
```

### Submenús

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/Navigation/submenus` | Obtener todos los submenús |
| GET | `/api/Navigation/submenus/{id}` | Obtener submenú por ID |
| GET | `/api/Navigation/submenus/menu/{menuId}` | Obtener submenús de un menú |
| POST | `/api/Navigation/submenus` | Crear nuevo submenú |
| PUT | `/api/Navigation/submenus/{id}` | Actualizar submenú |
| DELETE | `/api/Navigation/submenus/{id}` | Eliminar submenú |

**Estructura de datos (Submenú):**
```json
{
  "nombre": "string",
  "icono": "string",
  "id_Menu": 0,
  "nOrden": 0
}
```

**Respuesta:**
```json
{
  "id_Submenu": 1,
  "nombre": "Movimientos",
  "icono": "arrows",
  "id_Menu": 1,
  "nOrden": 1
}
```

### Rutas (Formularios/Links)

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/Navigation/rutas` | Obtener todas las rutas |
| GET | `/api/Navigation/rutas/{id}` | Obtener ruta por ID |
| GET | `/api/Navigation/rutas/submenu/{submenuId}` | Obtener rutas de un submenú |
| POST | `/api/Navigation/rutas` | Crear nueva ruta |
| PUT | `/api/Navigation/rutas/{id}` | Actualizar ruta |
| DELETE | `/api/Navigation/rutas/{id}` | Eliminar ruta |

**Estructura de datos (Ruta):**
```json
{
  "nombre": "string",
  "ruta": "string",
  "icono": "string",
  "id_Menu": 0,
  "id_Submenu": 0,
  "nOrden": 0
}
```

**Respuesta:**
```json
{
  "id_formulario": 1,
  "nombre": "Transferencias",
  "ruta": "/inventario/transferencias",
  "icono": "swap",
  "id_Menu": 1,
  "id_Submenu": 1,
  "nOrden": 1
}
```

## 🗄️ Estructura de la Base de Datos

### Tabla: FIB_WEB_LINK_MENU
- `Id_Menu` (int, PK)
- `Nombre` (varchar)
- `icono` (varchar)
- `NOrden` (int)

### Tabla: FIB_WEB_LINK_SUBMENU
- `Id_Submenu` (int, PK)
- `Nombre` (varchar)
- `icono` (varchar)
- `Id_Menu` (int, FK)
- `NOrden` (int)

### Tabla: FIB_WEB_FORM_LINK
- `ID_formulario` (int, PK)
- `Nombre` (varchar)
- `ruta` (varchar)
- `icono` (varchar)
- `ID_Menu` (int, FK)
- `ID_submenu` (int, FK)
- `NOrden` (int)

## 🔧 Configuración en Angular

### RouteService
El servicio está configurado en: `src/app/core/services/route.service.ts`

### Interfaces TypeScript
```typescript
// Menú
interface MenuResponse {
  id_Menu: number;
  nombre: string;
  icono: string;
  nOrden: number;
}

// Submenú
interface SubmenuResponse {
  id_Submenu: number;
  nombre: string;
  icono: string;
  id_Menu: number;
  nOrden: number;
}

// Ruta/Formulario
interface FormularioResponse {
  id_formulario: number;
  nombre: string;
  ruta: string;
  icono: string;
  id_Menu: number;
  id_Submenu: number;
  nOrden: number;
}
```

## 🌐 Proxy Configuration

El archivo `proxy.conf.json` redirige las peticiones:
```json
{
  "/api": {
    "target": "http://localhost:5000",
    "secure": false,
    "changeOrigin": true
  }
}
```

## ✅ Validaciones

### Menú
- `nombre`: requerido, mínimo 3 caracteres
- `icono`: requerido
- `nOrden`: requerido, mayor a 0

### Submenú
- `nombre`: requerido, mínimo 3 caracteres
- `icono`: requerido
- `id_Menu`: requerido
- `nOrden`: requerido, mayor a 0

### Ruta
- `nombre`: requerido, mínimo 3 caracteres
- `ruta`: requerido, formato `/path` (solo minúsculas y guiones)
- `icono`: requerido
- `id_Menu`: requerido
- `id_Submenu`: requerido (con S mayúscula)
- `nOrden`: requerido, mayor a 0

## 🚀 Uso en la Aplicación

1. **Cargar menús**: Se cargan automáticamente al iniciar el componente
2. **Crear nuevo elemento**: Click en "Nuevo Menú/Submenú/Formulario"
3. **Editar elemento**: Click en el ícono de editar
4. **Eliminar elemento**: Click en el ícono de eliminar (requiere confirmación)

## 📝 Notas Importantes

- Los IDs son de tipo `number`, no `string`
- El campo del submenú en las rutas es `id_Submenu` (con S mayúscula)
- Las rutas deben comenzar con `/`
- El orden (`nOrden`) determina la posición en el menú
