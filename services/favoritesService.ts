import AsyncStorage from '@react-native-async-storage/async-storage';
import { ENDPOINTS, STORAGE_KEYS } from './config';
import httpClient from './httpClient';
import {
    ApiResponse,
    FavoriteItem,
    TransportItem
} from './types';

class FavoritesService {
  // Get user's favorite items
  async getFavorites(): Promise<FavoriteItem[]> {
    try {
      console.log('Getting favorites from local storage');
      
      // For now, use local storage since transport items need to be synced with backend
      const localFavorites = await this.getLocalFavorites();
      console.log('Local favorites:', localFavorites.length);
      return localFavorites;

      /* Real API call - disabled until transport items are properly synced
      const response = await httpClient.get<ApiResponse<FavoriteItem[]>>(
        ENDPOINTS.FAVORITES.LIST
      );

      if (response.success && response.data) {
        // Cache locally for offline access
        await this.cacheLocalFavorites(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch favorites');
      }
      */
    } catch (error: any) {
      console.error('Get favorites error:', error);
      // Fallback to local favorites if API fails
      return this.getLocalFavorites();
    }
  }

  // Add item to favorites
  async addToFavorites(transportItem: TransportItem): Promise<FavoriteItem> {
    try {
      console.log('Adding to favorites:', transportItem);

      // Check if already in favorites locally
      const existingFavorites = await this.getLocalFavorites();
      const existingFavorite = existingFavorites.find(
        fav => fav.transport.id === transportItem.id
      );
      
      if (existingFavorite) {
        throw new Error('Item already in favorites');
      }

      // For now, just store locally since we don't have matching transport items in backend
      // TODO: Properly sync with backend when transport items are available
      const newFavorite = await this.addLocalFavorite(transportItem);
      console.log('Added to local favorites:', newFavorite);
      return newFavorite;

      /* Real API call - disabled until transport items are properly synced
      const request: FavoriteRequest = { transportId: transportItem.id };
      const response = await httpClient.post<ApiResponse<FavoriteItem>>(
        ENDPOINTS.FAVORITES.ADD,
        request
      );

      if (response.success && response.data) {
        // Update local cache
        await this.addLocalFavorite(transportItem);
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to add to favorites');
      }
      */
    } catch (error: any) {
      console.error('Add to favorites error:', error);
      throw new Error(error.message || 'Failed to add to favorites');
    }
  }

  // Remove item from favorites
  async removeFromFavorites(transportId: number): Promise<void> {
    try {
      console.log('Removing from favorites:', transportId);
      
      // Remove from local storage
      await this.removeLocalFavorite(transportId);
      console.log('Removed from local favorites');

      /* Real API call - disabled until transport items are properly synced
      const response = await httpClient.delete<ApiResponse<void>>(
        `${ENDPOINTS.FAVORITES.REMOVE}/${transportId}`
      );

      if (response.success) {
        // Update local cache
        await this.removeLocalFavorite(transportId);
      } else {
        throw new Error(response.message || 'Failed to remove from favorites');
      }
      */
    } catch (error: any) {
      console.error('Remove from favorites error:', error);
      throw new Error(error.message || 'Failed to remove from favorites');
    }
  }

  // Check if item is in favorites
  async isFavorite(transportId: number): Promise<boolean> {
    try {
      const favorites = await this.getLocalFavorites();
      return favorites.some(fav => fav.transport.id === transportId);
    } catch (error) {
      console.error('Check favorite status error:', error);
      return false;
    }
  }

  // Sync local favorites with server
  async syncFavorites(): Promise<void> {
    try {
      if (this.isDemoMode()) {
        // In demo mode, no sync needed
        return;
      }

      // Get local favorites
      const localFavorites = await this.getLocalFavorites();
      const localIds = localFavorites.map(fav => fav.transport.id);

      // Get server favorites
      const serverFavorites = await httpClient.get<ApiResponse<FavoriteItem[]>>(
        ENDPOINTS.FAVORITES.LIST
      );

      if (serverFavorites.success && serverFavorites.data) {
        const serverIds = serverFavorites.data.map(fav => fav.transport.id);

        // Find items to add to server (exist locally but not on server)
        const toAdd = localIds.filter(id => !serverIds.includes(id));
        for (const transportId of toAdd) {
          try {
            await httpClient.post(ENDPOINTS.FAVORITES.ADD, { transportId });
          } catch (error) {
            console.error(`Failed to sync favorite ${transportId} to server:`, error);
          }
        }

        // Update local cache with server data
        await this.cacheLocalFavorites(serverFavorites.data);
      }
    } catch (error) {
      console.error('Sync favorites error:', error);
      // Don't throw error for sync failures
    }
  }

  // Clear all favorites
  async clearFavorites(): Promise<void> {
    try {
      console.log('Clearing all favorites');
      
      // Get current user ID and clear user-specific favorites
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      const userId = userData ? JSON.parse(userData).id : 'anonymous';
      
      const storageKey = `${STORAGE_KEYS.FAVORITES}_${userId}`;
      await AsyncStorage.removeItem(storageKey);
      
      console.log('Cleared all local favorites for user:', userId);
    } catch (error) {
      console.error('Clear favorites error:', error);
      throw new Error('Failed to clear favorites');
    }
  }

  // Private methods

  private isDemoMode(): boolean {
    // Always use real API for user-specific favorites
    return false;
  }

  private async getLocalFavorites(): Promise<FavoriteItem[]> {
    try {
      // Get current user ID
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      const userId = userData ? JSON.parse(userData).id : 'anonymous';
      
      const storageKey = `${STORAGE_KEYS.FAVORITES}_${userId}`;
      const favoritesJson = await AsyncStorage.getItem(storageKey);
      if (!favoritesJson) return [];

      const favorites = JSON.parse(favoritesJson);
      // Ensure the structure matches FavoriteItem interface
      return favorites.map((item: any, index: number) => ({
        id: item.id || `local_${index}`,
        userId: userId,
        transportId: item.transport?.id || item.transportId,
        transport: item.transport || item,
        createdAt: item.createdAt || new Date().toISOString(),
      }));
    } catch (error) {
      console.error('Get local favorites error:', error);
      return [];
    }
  }

  private async addLocalFavorite(transportItem: TransportItem): Promise<FavoriteItem> {
    try {
      const currentFavorites = await this.getLocalFavorites();
      
      // Get current user ID
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      const userId = userData ? JSON.parse(userData).id : 'anonymous';
      
      const newFavorite: FavoriteItem = {
        id: `local_${Date.now()}`,
        userId: userId,
        transportId: transportItem.id,
        transport: transportItem,
        createdAt: new Date().toISOString(),
      };

      const updatedFavorites = [newFavorite, ...currentFavorites];
      const storageKey = `${STORAGE_KEYS.FAVORITES}_${userId}`;
      await AsyncStorage.setItem(storageKey, JSON.stringify(updatedFavorites));
      
      return newFavorite;
    } catch (error) {
      console.error('Add local favorite error:', error);
      throw new Error('Failed to save favorite locally');
    }
  }

  private async removeLocalFavorite(transportId: number): Promise<void> {
    try {
      const currentFavorites = await this.getLocalFavorites();
      
      // Get current user ID
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
      const userId = userData ? JSON.parse(userData).id : 'anonymous';
      
      const updatedFavorites = currentFavorites.filter(
        fav => fav.transport.id !== transportId
      );
      
      const storageKey = `${STORAGE_KEYS.FAVORITES}_${userId}`;
      await AsyncStorage.setItem(storageKey, JSON.stringify(updatedFavorites));
    } catch (error) {
      console.error('Remove local favorite error:', error);
      throw new Error('Failed to remove favorite locally');
    }
  }

  private async cacheLocalFavorites(favorites: FavoriteItem[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
    } catch (error) {
      console.error('Cache local favorites error:', error);
    }
  }

  // Utility method to get just the transport items (for backward compatibility)
  async getFavoriteTransportItems(): Promise<TransportItem[]> {
    try {
      const favorites = await this.getFavorites();
      return favorites.map(fav => fav.transport);
    } catch (error) {
      console.error('Get favorite transport items error:', error);
      return [];
    }
  }
}

// Export singleton instance
export const favoritesService = new FavoritesService();
export default favoritesService;