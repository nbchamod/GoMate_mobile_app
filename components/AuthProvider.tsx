import { useAppDispatch } from '@/store/hooks';
import { restoreAuthState } from '@/store/slices/authSlice';
import { loadFavorites } from '@/store/slices/favoritesSlice';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface AuthProviderProps {
  children: React.ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const [isLoading, setIsLoading] = useState(true);
  const dispatch = useAppDispatch();

  useEffect(() => {
    const restoreUserSession = async () => {
      try {
        // Restore auth state
        dispatch(restoreAuthState());
        
        // Load favorites
        dispatch(loadFavorites());
      } catch (error) {
        console.error('Error restoring user session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    restoreUserSession();
  }, [dispatch]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading GoMate...</Text>
      </View>
    );
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    fontSize: 18,
    color: '#007AFF',
    fontWeight: '600',
  },
});