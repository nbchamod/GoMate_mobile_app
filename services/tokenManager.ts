import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from './config';

export interface TokenData {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

class TokenManager {
  private refreshPromise: Promise<string | null> | null = null;

  // Store tokens securely
  async storeTokens(accessToken: string, refreshToken: string, expiresIn: number): Promise<void> {
    try {
      const expiresAt = Date.now() + (expiresIn * 1000); // Convert seconds to milliseconds
      
      const tokenData: TokenData = {
        accessToken,
        refreshToken,
        expiresAt,
      };

      await AsyncStorage.multiSet([
        [STORAGE_KEYS.AUTH_TOKEN, accessToken],
        [STORAGE_KEYS.REFRESH_TOKEN, refreshToken],
        ['token_expires_at', expiresAt.toString()],
      ]);

      console.log('✅ Tokens stored successfully');
    } catch (error) {
      console.error('❌ Failed to store tokens:', error);
      throw new Error('Failed to store authentication tokens');
    }
  }

  // Get stored access token
  async getAccessToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      console.error('Failed to get access token:', error);
      return null;
    }
  }

  // Get stored refresh token
  async getRefreshToken(): Promise<string | null> {
    try {
      return await AsyncStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    } catch (error) {
      console.error('Failed to get refresh token:', error);
      return null;
    }
  }

  // Check if access token is valid (not expired)
  async isTokenValid(): Promise<boolean> {
    try {
      const expiresAtStr = await AsyncStorage.getItem('token_expires_at');
      if (!expiresAtStr) return false;

      const expiresAt = parseInt(expiresAtStr, 10);
      const now = Date.now();
      
      // Add 5 minutes buffer before actual expiration
      const bufferTime = 5 * 60 * 1000; // 5 minutes in milliseconds
      
      return now < (expiresAt - bufferTime);
    } catch (error) {
      console.error('Failed to check token validity:', error);
      return false;
    }
  }

  // Get a valid access token (refresh if necessary)
  async getValidAccessToken(): Promise<string | null> {
    try {
      const accessToken = await this.getAccessToken();
      
      if (!accessToken) {
        console.log('No access token found');
        return null;
      }

      const isValid = await this.isTokenValid();
      
      if (isValid) {
        return accessToken;
      }

      console.log('Access token expired, attempting to refresh...');
      return await this.refreshAccessToken();
    } catch (error) {
      console.error('Failed to get valid access token:', error);
      return null;
    }
  }

  // Refresh access token using refresh token
  async refreshAccessToken(): Promise<string | null> {
    // Prevent multiple simultaneous refresh attempts
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = this.performTokenRefresh();
    const result = await this.refreshPromise;
    this.refreshPromise = null;
    
    return result;
  }

  private async performTokenRefresh(): Promise<string | null> {
    try {
      const refreshToken = await this.getRefreshToken();
      
      if (!refreshToken) {
        console.log('No refresh token found');
        await this.clearAllTokens();
        return null;
      }

      // Import authService here to avoid circular dependency
      const { authService } = await import('./authService');
      const newAccessToken = await authService.refreshToken();

      if (newAccessToken) {
        console.log('✅ Token refreshed successfully');
        return newAccessToken;
      } else {
        console.log('❌ Token refresh failed');
        await this.clearAllTokens();
        return null;
      }
    } catch (error) {
      console.error('Token refresh error:', error);
      await this.clearAllTokens();
      return null;
    }
  }

  // Clear all stored tokens
  async clearAllTokens(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.AUTH_TOKEN,
        STORAGE_KEYS.REFRESH_TOKEN,
        'token_expires_at',
      ]);
      
      console.log('🗑️ All tokens cleared');
    } catch (error) {
      console.error('Failed to clear tokens:', error);
    }
  }

  // Get token data for debugging
  async getTokenInfo(): Promise<{
    hasAccessToken: boolean;
    hasRefreshToken: boolean;
    isValid: boolean;
    expiresAt: string | null;
    timeUntilExpiry: number | null;
  }> {
    try {
      const accessToken = await this.getAccessToken();
      const refreshToken = await this.getRefreshToken();
      const isValid = await this.isTokenValid();
      const expiresAtStr = await AsyncStorage.getItem('token_expires_at');
      
      let timeUntilExpiry: number | null = null;
      if (expiresAtStr) {
        const expiresAt = parseInt(expiresAtStr, 10);
        timeUntilExpiry = Math.max(0, expiresAt - Date.now());
      }

      return {
        hasAccessToken: !!accessToken,
        hasRefreshToken: !!refreshToken,
        isValid,
        expiresAt: expiresAtStr ? new Date(parseInt(expiresAtStr, 10)).toISOString() : null,
        timeUntilExpiry,
      };
    } catch (error) {
      console.error('Failed to get token info:', error);
      return {
        hasAccessToken: false,
        hasRefreshToken: false,
        isValid: false,
        expiresAt: null,
        timeUntilExpiry: null,
      };
    }
  }

  // Schedule automatic token refresh
  scheduleTokenRefresh(): void {
    // Clear any existing timeout
    this.clearRefreshTimeout();

    this.getTokenInfo().then(({ timeUntilExpiry }) => {
      if (timeUntilExpiry && timeUntilExpiry > 0) {
        // Schedule refresh 5 minutes before expiration
        const refreshTime = Math.max(0, timeUntilExpiry - (5 * 60 * 1000));
        
        setTimeout(async () => {
          console.log('🔄 Scheduled token refresh executing...');
          await this.refreshAccessToken();
          // Schedule next refresh
          this.scheduleTokenRefresh();
        }, refreshTime);
        
        console.log(`⏰ Token refresh scheduled in ${Math.round(refreshTime / 1000 / 60)} minutes`);
      }
    }).catch(error => {
      console.error('Failed to schedule token refresh:', error);
    });
  }

  private refreshTimeoutId: NodeJS.Timeout | null = null;

  private clearRefreshTimeout(): void {
    if (this.refreshTimeoutId) {
      clearTimeout(this.refreshTimeoutId);
      this.refreshTimeoutId = null;
    }
  }
}

// Export singleton instance
export const tokenManager = new TokenManager();
export default tokenManager;