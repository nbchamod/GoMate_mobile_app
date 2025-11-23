import { favoritesService } from '@/services';
import type { FavoriteItem, TransportItem } from '@/services/types';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

interface FavoritesState {
  items: FavoriteItem[];
  isLoading: boolean;
  error: string | null;
}

const initialState: FavoritesState = {
  items: [],
  isLoading: false,
  error: null,
};

// Async thunks for favorites operations
export const loadFavorites = createAsyncThunk(
  'favorites/load',
  async (_, { rejectWithValue }) => {
    try {
      const favorites = await favoritesService.getFavorites();
      return favorites;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to load favorites');
    }
  }
);

export const addToFavorites = createAsyncThunk(
  'favorites/add',
  async (transportItem: TransportItem, { rejectWithValue }) => {
    try {
      const favorite = await favoritesService.addToFavorites(transportItem);
      return favorite;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to add to favorites');
    }
  }
);

export const removeFromFavorites = createAsyncThunk(
  'favorites/remove',
  async (transportId: number, { rejectWithValue }) => {
    try {
      await favoritesService.removeFromFavorites(transportId);
      return transportId;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to remove from favorites');
    }
  }
);

export const clearAllFavorites = createAsyncThunk(
  'favorites/clearAll',
  async (_, { rejectWithValue }) => {
    try {
      await favoritesService.clearFavorites();
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to clear favorites');
    }
  }
);

export const syncFavorites = createAsyncThunk(
  'favorites/sync',
  async (_, { rejectWithValue }) => {
    try {
      await favoritesService.syncFavorites();
      const favorites = await favoritesService.getFavorites();
      return favorites;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to sync favorites');
    }
  }
);

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Load favorites
      .addCase(loadFavorites.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loadFavorites.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(loadFavorites.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Add to favorites
      .addCase(addToFavorites.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addToFavorites.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items.unshift(action.payload);
      })
      .addCase(addToFavorites.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Remove from favorites
      .addCase(removeFromFavorites.pending, (state) => {
        state.error = null;
      })
      .addCase(removeFromFavorites.fulfilled, (state, action) => {
        state.items = state.items.filter(
          item => item.transport.id !== action.payload
        );
      })
      .addCase(removeFromFavorites.rejected, (state, action) => {
        state.error = action.payload as string;
      })
      
      // Clear all favorites
      .addCase(clearAllFavorites.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(clearAllFavorites.fulfilled, (state) => {
        state.isLoading = false;
        state.items = [];
      })
      .addCase(clearAllFavorites.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Sync favorites
      .addCase(syncFavorites.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(syncFavorites.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(syncFavorites.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  clearError,
  setLoading,
} = favoritesSlice.actions;

export default favoritesSlice.reducer;