import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';

class BookingService {
  private async getAuthToken(): Promise<string | null> {
    try {
      const token = await AsyncStorage.getItem('token');
      return token;
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const token = await this.getAuthToken();
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(options.headers || {}),
      },
      ...options,
    };

    const response = await fetch(`${API_URL}/api/bookings${endpoint}`, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Network error' }));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  async createBooking(bookingData: {
    transportId: string;
    passengers: string;
    date: string;
    contactNumber: string;
    specialRequests?: string;
  }) {
    try {
      const data = await this.makeRequest('/', {
        method: 'POST',
        body: JSON.stringify({
          transportId: bookingData.transportId,
          passengers: parseInt(bookingData.passengers),
          date: bookingData.date,
          contactNumber: bookingData.contactNumber,
          specialRequests: bookingData.specialRequests || '',
        }),
      });

      return {
        success: true,
        data: data.data,
        message: data.message,
      };
    } catch (error: any) {
      console.error('Create booking error:', error);
      return {
        success: false,
        error: error.message || 'Failed to create booking',
      };
    }
  }

  async getUserBookings() {
    try {
      const data = await this.makeRequest('/');
      
      return {
        success: true,
        data: data.data,
      };
    } catch (error: any) {
      console.error('Get bookings error:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch bookings',
      };
    }
  }

  async getBookingById(id: string) {
    try {
      const data = await this.makeRequest(`/${id}`);
      
      return {
        success: true,
        data: data.data,
      };
    } catch (error: any) {
      console.error('Get booking error:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch booking',
      };
    }
  }

  async cancelBooking(id: string) {
    try {
      const data = await this.makeRequest(`/${id}/cancel`, {
        method: 'PUT',
      });

      return {
        success: true,
        data: data.data,
        message: data.message,
      };
    } catch (error: any) {
      console.error('Cancel booking error:', error);
      return {
        success: false,
        error: error.message || 'Failed to cancel booking',
      };
    }
  }
}

export default new BookingService();