# 🔌 Backend API - Especificación

Documentación de los endpoints esperados por el sistema de autenticación.

## 📋 Información General

- **Base URL**: `http://localhost:3000/api` (configurable en `auth.service.ts`)
- **Content-Type**: `application/json`
- **Autenticación**: JWT Bearer Token

---

## 🔐 Endpoints de Autenticación

### 1. Login

Autentica un usuario y devuelve un token JWT.

**Endpoint**: `POST /api/auth/login`

**Request Body**:
```json
{
  "email": "string",
  "password": "string"
}
```

**Response Success (200)**:
```json
{
  "user": {
    "id": "string",
    "email": "string",
    "name": "string",
    "role": "string" // Opcional: "admin", "user", "editor", etc.
  },
  "token": "string", // JWT Token
  "refreshToken": "string" // Opcional
}
```

**Response Error (401)**:
```json
{
  "error": "Unauthorized",
  "message": "Credenciales inválidas"
}
```

**Ejemplo con Node.js/Express**:
```javascript
router.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  // Buscar usuario
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }
  
  // Verificar password
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }
  
  // Generar token
  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
  
  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    token,
    refreshToken: generateRefreshToken(user.id)
  });
});
```

---

### 2. Registro

Registra un nuevo usuario.

**Endpoint**: `POST /api/auth/register`

**Request Body**:
```json
{
  "email": "string",
  "password": "string",
  "name": "string"
}
```

**Response Success (201)**:
```json
{
  "user": {
    "id": "string",
    "email": "string",
    "name": "string",
    "role": "user"
  },
  "token": "string",
  "refreshToken": "string"
}
```

**Response Error (400)**:
```json
{
  "error": "Bad Request",
  "message": "El email ya está registrado"
}
```

**Ejemplo con Node.js/Express**:
```javascript
router.post('/auth/register', async (req, res) => {
  const { email, password, name } = req.body;
  
  // Verificar si existe
  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ message: 'El email ya está registrado' });
  }
  
  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);
  
  // Crear usuario
  const user = await User.create({
    email,
    password: hashedPassword,
    name,
    role: 'user'
  });
  
  // Generar token
  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
  
  res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    },
    token,
    refreshToken: generateRefreshToken(user.id)
  });
});
```

---

### 3. Refresh Token

Refresca un token JWT expirado.

**Endpoint**: `POST /api/auth/refresh`

**Request Body**:
```json
{
  "refreshToken": "string"
}
```

**Response Success (200)**:
```json
{
  "token": "string",
  "refreshToken": "string" // Opcional: nuevo refresh token
}
```

**Response Error (401)**:
```json
{
  "error": "Unauthorized",
  "message": "Refresh token inválido"
}
```

**Ejemplo con Node.js/Express**:
```javascript
router.post('/auth/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  
  try {
    // Verificar refresh token
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    
    // Buscar usuario
    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ message: 'Usuario no encontrado' });
    }
    
    // Generar nuevo token
    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    
    res.json({ token });
  } catch (error) {
    res.status(401).json({ message: 'Refresh token inválido' });
  }
});
```

---

### 4. Validar Token

Valida si un token JWT es válido.

**Endpoint**: `GET /api/auth/validate`

**Headers**:
```
Authorization: Bearer {token}
```

**Response Success (200)**:
```json
{
  "valid": true,
  "user": {
    "id": "string",
    "email": "string",
    "name": "string",
    "role": "string"
  }
}
```

**Response Error (401)**:
```json
{
  "valid": false,
  "message": "Token inválido o expirado"
}
```

**Ejemplo con Node.js/Express**:
```javascript
// Middleware para verificar token
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token no proporcionado' });
  }
  
  const token = authHeader.substring(7);
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido' });
  }
};

router.get('/auth/validate', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.sub);
  
  res.json({
    valid: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
});
```

---

## 🛡️ Middleware de Autenticación

El frontend envía el token en el header `Authorization` automáticamente gracias al interceptor.

**Header enviado**:
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Middleware de ejemplo (Node.js/Express)**:

```javascript
// middleware/auth.middleware.js
const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  try {
    // Obtener token del header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ 
        message: 'Token de autenticación no proporcionado' 
      });
    }
    
    // Extraer token
    const token = authHeader.substring(7);
    
    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Agregar usuario al request
    req.user = decoded;
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expirado' });
    }
    return res.status(401).json({ message: 'Token inválido' });
  }
};

module.exports = authMiddleware;
```

**Uso en rutas protegidas**:

```javascript
const authMiddleware = require('./middleware/auth.middleware');

// Ruta protegida
router.get('/api/perfil', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.sub);
  res.json(user);
});

// Rutas públicas (sin middleware)
router.get('/api/public/info', (req, res) => {
  res.json({ message: 'Esta es una ruta pública' });
});
```

---

## 🎯 Middleware de Roles

Verificación de roles en el backend:

```javascript
// middleware/role.middleware.js
const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'No autenticado' });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: 'No tienes permisos para acceder a este recurso' 
      });
    }
    
    next();
  };
};

module.exports = roleMiddleware;
```

**Uso**:

```javascript
const authMiddleware = require('./middleware/auth.middleware');
const roleMiddleware = require('./middleware/role.middleware');

// Solo admins
router.delete('/api/users/:id', 
  authMiddleware, 
  roleMiddleware(['admin']),
  async (req, res) => {
    // Eliminar usuario
  }
);

// Admins y editores
router.put('/api/posts/:id',
  authMiddleware,
  roleMiddleware(['admin', 'editor']),
  async (req, res) => {
    // Editar post
  }
);
```

---

## 🔒 Configuración de JWT

**Variables de entorno recomendadas (.env)**:

```bash
# JWT
JWT_SECRET=tu_secreto_super_seguro_aqui_cambiar_en_produccion
JWT_EXPIRES_IN=24h

# Refresh Token
REFRESH_TOKEN_SECRET=otro_secreto_diferente_para_refresh
REFRESH_TOKEN_EXPIRES_IN=7d

# Base de datos
DATABASE_URL=mongodb://localhost:27017/fibraweb

# CORS
ALLOWED_ORIGINS=http://localhost:4200,https://tuapp.com
```

**Configuración de CORS**:

```javascript
const cors = require('cors');

app.use(cors({
  origin: process.env.ALLOWED_ORIGINS.split(','),
  credentials: true
}));
```

---

## 📦 Estructura JWT Recomendada

**Payload del Token**:

```json
{
  "sub": "user_id_123",
  "email": "usuario@ejemplo.com",
  "role": "admin",
  "iat": 1234567890,
  "exp": 1234567890
}
```

**Generar Token**:

```javascript
const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h'
    }
  );
};
```

---

## 🧪 Testing con Postman

### 1. Login

```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@ejemplo.com",
  "password": "admin123"
}
```

### 2. Usar Token en Peticiones

```
GET http://localhost:3000/api/perfil
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 3. Refresh Token

```
POST http://localhost:3000/api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "refresh_token_aqui"
}
```

---

## 🚀 Ejemplo Completo Backend (Node.js + Express)

```javascript
// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

// Rutas
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api', require('./middleware/auth.middleware'), require('./routes/api.routes'));

// Iniciar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
```

---

## 📚 Recursos Adicionales

- [JWT.io](https://jwt.io/) - Decodificar y verificar tokens
- [Express.js](https://expressjs.com/)
- [Passport.js](http://www.passportjs.org/) - Estrategias de autenticación
- [bcrypt](https://www.npmjs.com/package/bcrypt) - Hash de passwords

---

¡Con esta especificación tu backend estará listo para integrarse con el frontend Angular! 🎉
