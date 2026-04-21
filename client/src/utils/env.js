// Environment validation utility

const requiredEnvVars = [
  'REACT_APP_API_URL',
];

const optionalEnvVars = [
  'REACT_APP_SOCKET_URL',
  'REACT_APP_SENTRY_DSN',
  'REACT_APP_GA_TRACKING_ID',
  'REACT_APP_ENABLE_ANALYTICS',
  'REACT_APP_ENABLE_DEBUG',
];

export const validateEnv = () => {
  const missing = [];
  const warnings = [];

  requiredEnvVars.forEach((key) => {
    if (!process.env[key]) {
      missing.push(key);
    }
  });

  optionalEnvVars.forEach((key) => {
    if (!process.env[key]) {
      warnings.push(`${key} is not set`);
    }
  });

  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing);
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }
  }

  if (warnings.length > 0 && process.env.NODE_ENV === 'development') {
    console.warn('Optional environment variables not set:', warnings);
  }

  // Log current environment
  console.log(`Running in ${process.env.NODE_ENV || 'development'} mode`);

  return {
    isValid: missing.length === 0,
    missing,
    warnings,
  };
};

export const getEnv = (key, defaultValue = '') => {
  return process.env[key] || defaultValue;
};

export const isProduction = () => process.env.NODE_ENV === 'production';
export const isDevelopment = () => process.env.NODE_ENV === 'development';
export const isTest = () => process.env.NODE_ENV === 'test';

export const config = {
  apiUrl: getEnv('REACT_APP_API_URL', '/api'),
  socketUrl: getEnv('REACT_APP_SOCKET_URL', 'http://localhost:5000'),
  sentryDsn: getEnv('REACT_APP_SENTRY_DSN'),
  gaTrackingId: getEnv('REACT_APP_GA_TRACKING_ID'),
  enableAnalytics: getEnv('REACT_APP_ENABLE_ANALYTICS', 'false') === 'true',
  enableDebug: getEnv('REACT_APP_ENABLE_DEBUG', 'false') === 'true',
};

export default {
  validateEnv,
  getEnv,
  isProduction,
  isDevelopment,
  isTest,
  config,
};