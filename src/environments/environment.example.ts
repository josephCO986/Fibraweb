// Variables de Entorno - Ejemplo
// Copia este archivo y renómbralo según el entorno:
// - environment.development.ts
// - environment.production.ts
// - environment.staging.ts

export const environment = {
  // Entorno
  production: false,
  environment: 'development',
  
  // API
  apiUrl: 'http://localhost:3000/api',
  apiTimeout: 30000, // 30 segundos
  
  // Aplicación
  appName: 'Fibraweb',
  appVersion: '1.0.0',
  
  // Autenticación
  auth: {
    tokenKey: 'auth_token',
    refreshTokenKey: 'refresh_token',
    userKey: 'user_data',
    tokenExpirationTime: 24 * 60 * 60 * 1000, // 24 horas en ms
  },
  
  // Features
  features: {
    enableRegistration: true,
    enablePasswordRecovery: true,
    enableRememberMe: true,
    enable2FA: false,
    enableOAuth: false,
    enableAnalytics: false,
  },
  
  // OAuth (si se implementa)
  oauth: {
    google: {
      clientId: 'your-google-client-id',
      enabled: false,
    },
    facebook: {
      appId: 'your-facebook-app-id',
      enabled: false,
    },
  },
  
  // Analytics (si se implementa)
  analytics: {
    googleAnalyticsId: 'UA-XXXXXXXXX-X',
    enabled: false,
  },
  
  // Logging
  logging: {
    level: 'debug', // 'error', 'warn', 'info', 'debug'
    enableConsole: true,
    enableRemote: false,
  },
  
  // Cache
  cache: {
    enabled: true,
    duration: 5 * 60 * 1000, // 5 minutos
  },
};
