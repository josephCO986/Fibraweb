// Archivo de configuración de entornos
// Puedes crear environment.development.ts y environment.production.ts

export const environment = {
  production: false,
  apiUrl: '/api', // Usa el proxy para evitar problemas de CORS
  appName: 'Fibraweb',
  appVersion: '1.0.0',
  
  // Configuración de autenticación
  auth: {
    tokenKey: 'auth_token',
    refreshTokenKey: 'refresh_token',
    userKey: 'user_data'
  },
  
  // Configuración de timeouts
  httpTimeout: 30000, // 30 segundos
  
  // Features flags
  features: {
    enableRegistration: true,
    enablePasswordRecovery: true,
    enableRememberMe: true,
    enable2FA: false
  }
};
