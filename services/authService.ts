import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENDPOINTS, STORAGE_KEYS } from './config';
import httpClient from './httpClient';
import { tokenManager } from './tokenManager';
import {
    ApiResponse,
    AuthResponse,
    LoginRequest,
    RegisterRequest,
    User
} from './types';

class AuthService {
  // Login user
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      // For development/demo - simulate API call with mock data
      if (this.isDemoMode()) {
        return this.handleDemoLogin(credentials);
      }

      // Real API call
      const response = await httpClient.post<ApiResponse<AuthResponse>>(
        ENDPOINTS.AUTH.LOGIN,
        credentials
      );

      if (response.success && response.data) {
        await this.storeAuthData(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Login failed');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(error.message || 'Login failed');
    }
  }

  // Register new user
  async register(userData: RegisterRequest): Promise<AuthResponse> {
    try {
      console.log('Attempting registration with:', { firstName: userData.firstName, lastName: userData.lastName, email: userData.email });
      
      // For development/demo - simulate API call
      if (this.isDemoMode()) {
        console.log('Running in demo mode');
        return this.handleDemoRegister(userData);
      }

      console.log('Making real API call to backend');
      // Real API call
      const response = await httpClient.post<ApiResponse<AuthResponse>>(
        ENDPOINTS.AUTH.REGISTER,
        userData
      );

      console.log('Registration response:', response);

      if (response.success && response.data) {
        await this.storeAuthData(response.data);
        console.log('Registration successful, auth data stored');
        return response.data;
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      throw new Error(error.message || 'Registration failed');
    }
  }

  // Logout user
  async logout(): Promise<void> {
    try {
      // Call logout endpoint if using real API
      if (!this.isDemoMode()) {
        const token = await this.getAuthToken();
        if (token) {
          await httpClient.post(ENDPOINTS.AUTH.LOGOUT);
        }
      }
    } catch (error) {
      console.error('Logout API error:', error);
      // Continue with local logout even if API fails
    } finally {
      // Clear all authentication data
      await this.clearAuthData();
      console.log('User logged out successfully');
    }
  }

  // Refresh authentication token
  async refreshToken(): Promise<string | null> {
    try {
      const refreshToken = await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      // For demo mode, just return existing token
      if (this.isDemoMode()) {
        const existingToken = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        return existingToken;
      }

      // Real API call
      const response = await httpClient.post<ApiResponse<{ token: string; refreshToken: string }>>(
        ENDPOINTS.AUTH.REFRESH,
        { refreshToken }
      );

      if (response.success && response.data) {
        await AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.data.token);
        await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, response.data.refreshToken);
        return response.data.token;
      } else {
        throw new Error('Token refresh failed');
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      await this.clearAuthData();
      return null;
    }
  }

  // Get current user profile
  async getUserProfile(): Promise<User | null> {
    try {
      // Check if user is authenticated
      const token = await this.getAuthToken();
      if (!token) {
        return null;
      }

      // For demo mode, return stored user data
      if (this.isDemoMode()) {
        const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
        return userData ? JSON.parse(userData) : null;
      }

      // Real API call
      const response = await httpClient.get<ApiResponse<User>>(ENDPOINTS.AUTH.PROFILE);
      
      if (response.success && response.data) {
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(response.data));
        return response.data;
      }
      
      return null;
    } catch (error) {
      console.error('Get user profile error:', error);
      return null;
    }
  }

  // Check if user is authenticated
  async isAuthenticated(): Promise<boolean> {
    try {
      const token = await this.getAuthToken();
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      return !!(token && userData);
    } catch (error) {
      console.error('Check authentication error:', error);
      return false;
    }
  }

  // Get stored authentication token
  async getAuthToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      console.error('Get auth token error:', error);
      return null;
    }
  }

  // Get stored user data
  async getStoredUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Get stored user error:', error);
      return null;
    }
  }

  // Private methods

  private async storeAuthData(authData: AuthResponse): Promise<void> {
    try {
      console.log('Storing auth data:', { user: authData.user.email, hasToken: !!authData.token });
      
      // Store tokens using token manager
      await tokenManager.storeTokens(
        authData.token,
        authData.refreshToken,
        authData.expiresIn
      );
      
      // Store user data
      await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(authData.user));
      
      // Schedule token refresh
      tokenManager.scheduleTokenRefresh();
      
      console.log('Auth data stored successfully');
      
    } catch (error) {
      console.error('Store auth data error:', error);
      throw new Error('Failed to store authentication data');
    }
  }

  private async clearAuthData(): Promise<void> {
    try {
      await Promise.all([
        tokenManager.clearAllTokens(),
        AsyncStorage.removeItem(STORAGE_KEYS.USER_DATA)
      ]);
      console.log('All auth data cleared successfully');
    } catch (error) {
      console.error('Clear auth data error:', error);
      // Don't throw error as we want logout to always succeed
    }
  }

  private isDemoMode(): boolean {
    // Force real API usage - we have a backend running
    // Change this to true if you want to test demo mode
    return false;
  }

  // Demo mode handlers for development
  private async handleDemoLogin(credentials: LoginRequest): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Demo credentials validation
    if (credentials.email === 'demo@gomate.com' && credentials.password === 'demo123') {
      const authResponse: AuthResponse = {
        user: {
          id: '1',
          email: credentials.email,
          firstName: 'Demo',
          lastName: 'User',
          username: 'demouser',
          avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
        },
        token: 'demo_token_' + Date.now(),
        refreshToken: 'demo_refresh_token_' + Date.now(),
        expiresIn: 3600,
      };
      return authResponse;
    }
    
    // For demo purposes, allow any valid email/password combination
    if (credentials.email.includes('@') && credentials.password.length >= 6) {
      const authResponse: AuthResponse = {
        user: {
          id: Math.random().toString(36).substring(7),
          email: credentials.email,
          firstName: credentials.email.split('@')[0].charAt(0).toUpperCase() + credentials.email.split('@')[0].slice(1),
          lastName: 'User',
          username: credentials.email.split('@')[0],
        },
        token: 'demo_token_' + Date.now(),
        refreshToken: 'demo_refresh_token_' + Date.now(),
        expiresIn: 3600,
      };
      return authResponse;
    }
    
    throw new Error('Invalid email or password');
  }

  private async handleDemoRegister(userData: RegisterRequest): Promise<AuthResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Basic validation
    if (!userData.email.includes('@')) {
      throw new Error('Invalid email format');
    }
    if (userData.password.length < 6) {
      throw new Error('Password must be at least 6 characters');
    }
    if (!userData.firstName.trim() || !userData.lastName.trim()) {
      throw new Error('First name and last name are required');
    }
    
    const authResponse: AuthResponse = {
      user: {
        id: Math.random().toString(36).substring(7),
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        username: userData.username,
      },
      token: 'demo_token_' + Date.now(),
      refreshToken: 'demo_refresh_token_' + Date.now(),
      expiresIn: 3600,
    };
    
    return authResponse;
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;