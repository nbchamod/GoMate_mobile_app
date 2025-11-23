import { transportService } from '@/services';
import type {
  TransportItem,
  TransportSearchRequest
} from '@/services/types';
import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

interface TransportState {
  items: TransportItem[];
  filteredItems: TransportItem[];
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
  selectedType: string;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    types: string[];
    operators: string[];
    priceRange: { min: number; max: number };
  };
}

const initialState: TransportState = {
  items: [],
  filteredItems: [],
  isLoading: false,
  error: null,
  searchQuery: '',
  selectedType: 'all',
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
  filters: {
    types: [],
    operators: [],
    priceRange: { min: 0, max: 10000 },
  },
};

// Helper function to apply filters to the items
const applyFilters = (state: TransportState) => {
  let filtered = [...state.items];

  // Apply type filter
  if (state.selectedType && state.selectedType !== 'all') {
    filtered = filtered.filter(item => item.type === state.selectedType);
  }

  // Apply search query filter
  if (state.searchQuery && state.searchQuery.trim().length > 0) {
    const query = state.searchQuery.toLowerCase().trim();
    filtered = filtered.filter(item => {
      const searchableFields = [
        item.name,
        item.description,
        item.from,
        item.to,
        item.destination,
        item.operator
      ];
      
      return searchableFields.some(field => 
        field && field.toLowerCase().includes(query)
      );
    });
  }

  state.filteredItems = filtered;
  // Update pagination total
  state.pagination.total = filtered.length;
  state.pagination.totalPages = Math.ceil(filtered.length / state.pagination.limit);
};

// Async thunk for fetching transport data
export const fetchTransportData = createAsyncThunk(
  'transport/fetchData',
  async (params: TransportSearchRequest | undefined, { rejectWithValue }) => {
    try {
      const response = await transportService.getTransportItems(params);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch transport data');
    }
  }
);

// Async thunk for searching transport items
export const searchTransportData = createAsyncThunk(
  'transport/searchData',
  async (searchParams: TransportSearchRequest, { rejectWithValue }) => {
    try {
      const response = await transportService.searchTransportItems(searchParams);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Search failed');
    }
  }
);

// Async thunk for getting transport details
export const fetchTransportDetails = createAsyncThunk(
  'transport/fetchDetails',
  async (transportId: number, { rejectWithValue }) => {
    try {
      const response = await transportService.getTransportDetails(transportId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch transport details');
    }
  }
);

const transportSlice = createSlice({
  name: 'transport',
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      // Apply filtering immediately
      applyFilters(state);
    },
    setSelectedType: (state, action: PayloadAction<string>) => {
      state.selectedType = action.payload;
      // Apply filtering immediately
      applyFilters(state);
    },
    clearError: (state) => {
      state.error = null;
    },
    setPage: (state, action: PayloadAction<number>) => {
      state.pagination.page = action.payload;
    },
    resetFilters: (state) => {
      state.searchQuery = '';
      state.selectedType = 'all';
      state.pagination.page = 1;
      // Apply filtering after reset
      applyFilters(state);
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch transport data
      .addCase(fetchTransportData.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTransportData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload.items;
        state.pagination = action.payload.pagination;
        state.filters = action.payload.filters;
        // Apply current filters to the new data
        applyFilters(state);
      })
      .addCase(fetchTransportData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Search transport data
      .addCase(searchTransportData.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchTransportData.fulfilled, (state, action) => {
        state.isLoading = false;
        state.filteredItems = action.payload.items;
        state.pagination = action.payload.pagination;
      })
      .addCase(searchTransportData.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch transport details
      .addCase(fetchTransportDetails.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTransportDetails.fulfilled, (state, action) => {
        state.isLoading = false;
        // Update the item in the list if it exists
        const index = state.items.findIndex(item => item.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(fetchTransportDetails.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  setSearchQuery,
  setSelectedType,
  clearError,
  setPage,
  resetFilters,
} = transportSlice.actions;

export default transportSlice.reducer;