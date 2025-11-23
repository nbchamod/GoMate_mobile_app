import AppInitializer from '@/components/AppInitializer';
import AuthProvider from '@/components/AuthProvider';
import { store } from '@/store';
import { useAppSelector } from '@/store/hooks';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { Provider } from 'react-redux';

import { useTheme } from '@/hooks/use-theme';
import { useEffect } from 'react';

export const unstable_settings = {
  anchor: '(tabs)',
};

function NavigationProvider() {
  const { isDarkMode, colorScheme } = useTheme();
  const { isAuthenticated, isLoading, user } = useAppSelector((state) => state.auth);
  const router = useRouter();

  useEffect(() => {
    console.log('Navigation effect:', { isAuthenticated, isLoading, user: !!user });
    
    // Don't navigate during loading
    if (isLoading) {
      return;
    }

    // Use a timeout to prevent navigation conflicts
    const navigate = () => {
      if (!isAuthenticated) {
        console.log('User not authenticated, navigating to login');
        router.replace('/login');
      } else {
        console.log('User authenticated, navigating to dashboard');
        router.replace('/(tabs)');
      }
    };

    // Small delay to prevent race conditions
    const timeoutId = setTimeout(navigate, 50);
    
    return () => clearTimeout(timeoutId);
  }, [isAuthenticated, isLoading, router]);

  return (
    <ThemeProvider value={isDarkMode ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="edit-profile" options={{ 
          title: 'Edit Profile', 
          headerBackTitle: 'Profile',
          presentation: 'modal' 
        }} />
        <Stack.Screen name="booking" options={{ 
          title: 'Book Now', 
          headerBackTitle: 'Details',
          headerShown: false 
        }} />
        <Stack.Screen name="bookings" options={{ 
          title: 'My Bookings', 
          headerBackTitle: 'Profile',
          headerShown: false 
        }} />
        <Stack.Screen name="details" options={{ title: 'Details', headerBackTitle: 'Back' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AppInitializer>
        <AuthProvider>
          <NavigationProvider />
        </AuthProvider>
      </AppInitializer>
    </Provider>
  );
}
