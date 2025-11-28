export const environment = {
  production: true,
  environment: 'production',
  apiUrl: 'https://api.tudominio.com/api',
  apiTimeout: 30000,
  appName: 'Fibraweb',
  appVersion: '1.0.0',
  auth: {
    tokenKey: 'auth_token',
    refreshTokenKey: 'refresh_token',
    userKey: 'user_data',
    tokenExpirationTime: 24 * 60 * 60 * 1000,
  },
  features: {
    enableRegistration: true,
    enablePasswordRecovery: true,
    enableRememberMe: true,
    enable2FA: false,
    enableOAuth: false,
    enableAnalytics: true,
  },
  oauth: {
    google: {
      clientId: '',
      enabled: false,
    },
    facebook: {
      appId: '',
      enabled: false,
    },
  },
  analytics: {
    googleAnalyticsId: '',
    enabled: true,
  },
  logging: {
    level: 'error',
    enableConsole: false,
    enableRemote: true,
  },
  cache: {
    enabled: true,
    duration: 10 * 60 * 1000,
  },
};
