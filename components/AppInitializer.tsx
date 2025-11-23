import { config, validateConfig } from '@/config/appConfig';
import { tokenManager } from '@/services';
import { useAppDispatch } from '@/store/hooks';
import { restoreAuthState } from '@/store/slices/authSlice';
import { loadFavorites, syncFavorites } from '@/store/slices/favoritesSlice';
import React, { useEffect } from 'react';

export const AppInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Validate configuration
        if (!validateConfig()) {
          console.error('⚠️ App configuration validation failed');
        }

        // Log environment info
        if (config.DEBUG_MODE) {
          console.log('🚀 GoMate App Initializing...');
          console.log('Environment:', config.ENVIRONMENT);
          console.log('API URL:', config.API_URL);
          
          // Log token info for debugging
          const tokenInfo = await tokenManager.getTokenInfo();
          console.log('🔐 Token Info:', tokenInfo);
        }

        // Initialize authentication state
        console.log('🔄 Restoring authentication state...');
        await dispatch(restoreAuthState());

        // Check if user is authenticated and load user data
        const isAuthenticated = await tokenManager.isTokenValid();
        
        if (isAuthenticated) {
          console.log('✅ User is authenticated, loading favorites...');
          
          // Load favorites
          await dispatch(loadFavorites());
          
          // Sync favorites with server in background
          setTimeout(async () => {
            try {
              await dispatch(syncFavorites());
              console.log('🔄 Favorites synced with server');
            } catch (error) {
              console.log('⚠️ Favorites sync failed:', error);
            }
          }, 2000);

          // Schedule token refresh
          tokenManager.scheduleTokenRefresh();
        } else {
          console.log('❌ User not authenticated');
        }

        console.log('✅ App initialization completed');
      } catch (error) {
        console.error('❌ App initialization failed:', error);
      }
    };

    initializeApp();
  }, [dispatch]);

  return <>{children}</>;
};

export default AppInitializer;