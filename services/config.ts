import { config } from '../config/appConfig';

// API Configuration using centralized app config
export const API_CONFIG = {
  BASE_URL: config.API_URL,
  TIMEOUT: config.API_TIMEOUT,
  RETRY_ATTEMPTS: 3,
};

// API Endpoints
export const ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/profile',
  },
  // Transport
  TRANSPORT: {
    LIST: '/transport',
    SEARCH: '/transport/search',
    DETAILS: '/transport',
    ROUTES: '/transport/routes',
  },
  // Favorites
  FAVORITES: {
    LIST: '/favorites',
    ADD: '/favorites',
    REMOVE: '/favorites',
    SYNC: '/favorites/sync',
  },
  // User
  USER: {
    PROFILE: '/user/profile',
    UPDATE: '/user/profile',
  },
};

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_DATA: 'user_data',
  FAVORITES: 'favorites',
};