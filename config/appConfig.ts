// Environment configuration for different deployment environments

export interface AppConfig {
  API_URL: string;
  API_TIMEOUT: number;
  ENVIRONMENT: 'development' | 'staging' | 'production';
  DEBUG_MODE: boolean;
  SENTRY_DSN?: string;
  GOOGLE_MAPS_API_KEY?: string;
  ANALYTICS_ENABLED: boolean;
}

// Get environment from Expo configuration or default to development
const getEnvironment = (): 'development' | 'staging' | 'production' => {
  if (__DEV__) return 'development';
  
  // You can set these in your app.json or eas.json
  const env = process.env.EXPO_PUBLIC_ENVIRONMENT;
  if (env === 'staging' || env === 'production') {
    return env;
  }
  
  return 'development';
};

const environment = getEnvironment();

// Configuration for each environment
const configs: Record<string, AppConfig> = {
  development: {
    API_URL: process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api',
    API_TIMEOUT: 15000,
    ENVIRONMENT: 'development',
    DEBUG_MODE: true,
    ANALYTICS_ENABLED: false,
    GOOGLE_MAPS_API_KEY: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
  },
  
  staging: {
    API_URL: process.env.EXPO_PUBLIC_API_URL || 'https://staging-api.gomate.com/api/v1',
    API_TIMEOUT: 10000,
    ENVIRONMENT: 'staging',
    DEBUG_MODE: true,
    ANALYTICS_ENABLED: true,
    SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN,
    GOOGLE_MAPS_API_KEY: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
  },
  
  production: {
    API_URL: process.env.EXPO_PUBLIC_API_URL || 'https://api.gomate.com/api/v1',
    API_TIMEOUT: 8000,
    ENVIRONMENT: 'production',
    DEBUG_MODE: false,
    ANALYTICS_ENABLED: true,
    SENTRY_DSN: process.env.EXPO_PUBLIC_SENTRY_DSN,
    GOOGLE_MAPS_API_KEY: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
  },
};

// Export the current configuration
export const config: AppConfig = configs[environment];

// Validation helper
export const validateConfig = (): boolean => {
  const requiredFields: (keyof AppConfig)[] = ['API_URL', 'API_TIMEOUT', 'ENVIRONMENT'];
  
  for (const field of requiredFields) {
    if (!config[field]) {
      console.error(`Missing required configuration: ${field}`);
      return false;
    }
  }
  
  if (config.ENVIRONMENT === 'production') {
    if (!config.SENTRY_DSN) {
      console.warn('Sentry DSN not configured for production environment');
    }
  }
  
  return true;
};

// Log current configuration (only in development)
if (config.DEBUG_MODE) {
  console.log('🔧 App Configuration:', {
    environment: config.ENVIRONMENT,
    apiUrl: config.API_URL,
    debugMode: config.DEBUG_MODE,
    analyticsEnabled: config.ANALYTICS_ENABLED,
  });
}