import AsyncStorage from '@react-native-async-storage/async-storage';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ThemeState {
  isDarkMode: boolean;
  isSystemTheme: boolean;
}

const initialState: ThemeState = {
  isDarkMode: false,
  isSystemTheme: true,
};

const themeSlice = createSlice({
  name: 'theme',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.isDarkMode = !state.isDarkMode;
      state.isSystemTheme = false;
      // Save to storage
      AsyncStorage.setItem('@gomate_theme_mode', JSON.stringify({
        isDarkMode: state.isDarkMode,
        isSystemTheme: state.isSystemTheme,
      }));
    },
    setDarkMode: (state, action: PayloadAction<boolean>) => {
      state.isDarkMode = action.payload;
      state.isSystemTheme = false;
      // Save to storage
      AsyncStorage.setItem('@gomate_theme_mode', JSON.stringify({
        isDarkMode: state.isDarkMode,
        isSystemTheme: state.isSystemTheme,
      }));
    },
    setSystemTheme: (state, action: PayloadAction<boolean>) => {
      state.isSystemTheme = true;
      state.isDarkMode = action.payload;
      // Save to storage
      AsyncStorage.setItem('@gomate_theme_mode', JSON.stringify({
        isDarkMode: state.isDarkMode,
        isSystemTheme: state.isSystemTheme,
      }));
    },
    restoreThemeFromStorage: (state, action: PayloadAction<{isDarkMode: boolean, isSystemTheme: boolean}>) => {
      state.isDarkMode = action.payload.isDarkMode;
      state.isSystemTheme = action.payload.isSystemTheme;
    },
  },
});

export const {
  toggleTheme,
  setDarkMode,
  setSystemTheme,
  restoreThemeFromStorage,
} = themeSlice.actions;

export default themeSlice.reducer;