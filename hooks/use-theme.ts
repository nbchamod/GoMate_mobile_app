import { darkTheme, lightTheme, Theme } from '@/constants/theme';
import { RootState } from '@/store';
import { restoreThemeFromStorage, setSystemTheme } from '@/store/slices/themeSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';
import { ColorSchemeName, useColorScheme } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export function useTheme() {
  const dispatch = useDispatch();
  const systemColorScheme = useColorScheme();
  const { isDarkMode, isSystemTheme } = useSelector((state: RootState) => state.theme);

  // Restore theme from storage on app start
  useEffect(() => {
    const restoreTheme = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem('@gomate_theme_mode');
        if (storedTheme) {
          const parsed = JSON.parse(storedTheme);
          dispatch(restoreThemeFromStorage(parsed));
        } else {
          // Default to system theme
          const systemIsDark = systemColorScheme === 'dark';
          dispatch(setSystemTheme(systemIsDark));
        }
      } catch (error) {
        console.error('Error restoring theme:', error);
        // Fallback to system theme
        const systemIsDark = systemColorScheme === 'dark';
        dispatch(setSystemTheme(systemIsDark));
      }
    };

    restoreTheme();
  }, [dispatch, systemColorScheme]);

  // Update theme when system theme changes and we're using system theme
  useEffect(() => {
    if (isSystemTheme && systemColorScheme) {
      const systemIsDark = systemColorScheme === 'dark';
      if (systemIsDark !== isDarkMode) {
        dispatch(setSystemTheme(systemIsDark));
      }
    }
  }, [systemColorScheme, isSystemTheme, isDarkMode, dispatch]);

  const currentTheme: Theme = isDarkMode ? darkTheme : lightTheme;

  return {
    theme: currentTheme,
    isDarkMode,
    isSystemTheme,
    colorScheme: (isDarkMode ? 'dark' : 'light') as ColorSchemeName,
  };
}

export function useThemeColors() {
  const { theme } = useTheme();
  return theme.colors;
}

export function useThemedStyles<T>(
  styleCreator: (theme: Theme) => T
): T {
  const { theme } = useTheme();
  return styleCreator(theme);
}