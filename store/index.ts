import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import bookingSlice from './slices/bookingSlice';
import favoritesSlice from './slices/favoritesSlice';
import themeSlice from './slices/themeSlice';
import transportSlice from './slices/transportSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    transport: transportSlice,
    favorites: favoritesSlice,
    theme: themeSlice,
    booking: bookingSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;