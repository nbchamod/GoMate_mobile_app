import { ENDPOINTS } from './config';
import httpClient from './httpClient';
import {
  ApiResponse,
  TransportItem,
  TransportResponse,
  TransportSearchRequest
} from './types';

class TransportService {
  // Fetch all transport items with optional search and filters
  async getTransportItems(params?: TransportSearchRequest): Promise<TransportResponse> {
    try {
      // For development/demo - use mock data
      if (this.isDemoMode()) {
        return this.getMockTransportData(params);
      }

      // Real API call
      const response = await httpClient.get<ApiResponse<TransportResponse>>(
        ENDPOINTS.TRANSPORT.LIST,
        { params }
      );

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch transport data');
      }
    } catch (error: any) {
      console.error('Get transport items error:', error);
      throw new Error(error.message || 'Failed to fetch transport data');
    }
  }

  // Search transport items
  async searchTransportItems(searchParams: TransportSearchRequest): Promise<TransportResponse> {
    try {
      // For development/demo - filter mock data
      if (this.isDemoMode()) {
        return this.getMockTransportData(searchParams);
      }

      // Real API call
      const response = await httpClient.get<ApiResponse<TransportResponse>>(
        ENDPOINTS.TRANSPORT.SEARCH,
        { params: searchParams }
      );

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Search failed');
      }
    } catch (error: any) {
      console.error('Search transport items error:', error);
      throw new Error(error.message || 'Search failed');
    }
  }

  // Get transport item details
  async getTransportDetails(id: number): Promise<TransportItem> {
    try {
      // For development/demo - find in mock data
      if (this.isDemoMode()) {
        const mockData = this.getAllMockData();
        const item = mockData.find(item => item.id === id);
        if (!item) {
          throw new Error('Transport item not found');
        }
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 500));
        return item;
      }

      // Real API call
      const response = await httpClient.get<ApiResponse<TransportItem>>(
        `${ENDPOINTS.TRANSPORT.DETAILS}/${id}`
      );

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch transport details');
      }
    } catch (error: any) {
      console.error('Get transport details error:', error);
      throw new Error(error.message || 'Failed to fetch transport details');
    }
  }

  // Get routes for a specific transport item
  async getTransportRoutes(transportId: number): Promise<any[]> {
    try {
      // For development/demo - return mock routes
      if (this.isDemoMode()) {
        await new Promise(resolve => setTimeout(resolve, 300));
        return this.getMockRoutes(transportId);
      }

      // Real API call
      const response = await httpClient.get<ApiResponse<any[]>>(
        `${ENDPOINTS.TRANSPORT.ROUTES}/${transportId}`
      );

      if (response.success && response.data) {
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to fetch routes');
      }
    } catch (error: any) {
      console.error('Get transport routes error:', error);
      throw new Error(error.message || 'Failed to fetch routes');
    }
  }

  // Private methods

  private isDemoMode(): boolean {
    return process.env.NODE_ENV === 'development' || !process.env.EXPO_PUBLIC_API_URL;
  }

  private async getMockTransportData(params?: TransportSearchRequest): Promise<TransportResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    let filteredItems = this.getAllMockData();

    // Apply filters
    if (params?.type && params.type !== 'all') {
      filteredItems = filteredItems.filter(item => item.type === params.type);
    }

    if (params?.query) {
      const query = params.query.toLowerCase().trim();
      if (query.length > 0) {
        filteredItems = filteredItems.filter(item => {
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
    }

    if (params?.from && params.from.trim().length > 0) {
      const fromQuery = params.from.toLowerCase().trim();
      filteredItems = filteredItems.filter(item => 
        item.from && item.from.toLowerCase().includes(fromQuery)
      );
    }

    if (params?.to && params.to.trim().length > 0) {
      const toQuery = params.to.toLowerCase().trim();
      filteredItems = filteredItems.filter(item => 
        item.to && item.to.toLowerCase().includes(toQuery)
      );
    }

    // Apply sorting
    if (params?.sortBy) {
      filteredItems.sort((a, b) => {
        let aVal: any, bVal: any;
        
        switch (params.sortBy) {
          case 'price':
            aVal = a.price || 0;
            bVal = b.price || 0;
            break;
          case 'rating':
            aVal = a.rating || 0;
            bVal = b.rating || 0;
            break;
          case 'departure':
            aVal = a.departure || '';
            bVal = b.departure || '';
            break;
          case 'duration':
            aVal = a.duration || '';
            bVal = b.duration || '';
            break;
          default:
            return 0;
        }

        if (params.sortOrder === 'desc') {
          return bVal > aVal ? 1 : -1;
        }
        return aVal > bVal ? 1 : -1;
      });
    }

    // Apply pagination
    const page = params?.page || 1;
    const limit = params?.limit || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedItems = filteredItems.slice(startIndex, endIndex);

    return {
      items: paginatedItems,
      pagination: {
        page,
        limit,
        total: filteredItems.length,
        totalPages: Math.ceil(filteredItems.length / limit),
      },
      filters: {
        types: ['bus', 'train', 'metro', 'flight', 'destination'],
        operators: Array.from(
          new Set(
            this.getAllMockData()
              .map(item => item.operator)
              .filter((operator): operator is string => operator != null && operator.trim().length > 0)
          )
        ),
        priceRange: { min: 0, max: 10000 },
      },
    };
  }

  private getAllMockData(): TransportItem[] {
    return [
      {
        id: 1,
        name: 'Express Bus 101',
        type: 'bus',
        from: 'Colombo',
        to: 'Kandy',
        departure: '08:00',
        arrival: '11:30',
        price: 250,
        status: 'active',
        description: 'Comfortable air-conditioned bus service with reclining seats',
        image: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=400&h=250&fit=crop&crop=center',
        duration: '3h 30m',
        operator: 'SLTB',
        rating: 4.2,
        amenities: ['AC', 'WiFi', 'Charging ports', 'Refreshments'],
        availableSeats: 15
      },
      {
        id: 2,
        name: 'Blue Line Train',
        type: 'train',
        from: 'Colombo Fort',
        to: 'Galle',
        departure: '06:45',
        arrival: '09:15',
        price: 180,
        status: 'active',
        description: 'Scenic coastal railway journey with ocean views',
        image: 'https://cdn.businessday.ng/wp-content/uploads/2025/08/Lagos-blue-line-rail-1.png',
        duration: '2h 30m',
        operator: 'Sri Lanka Railways',
        rating: 4.5,
        amenities: ['Observation car', 'Dining car', 'AC coaches'],
        availableSeats: 45
      },
      {
        id: 3,
        name: 'Metro Line 1',
        type: 'metro',
        from: 'Colombo Central',
        to: 'Malabe',
        departure: '07:15',
        arrival: '08:00',
        price: 50,
        status: 'delayed',
        description: 'Modern metro service with Wi-Fi and real-time updates',
        image: 'https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=400&h=250&fit=crop&crop=center',
        duration: '45m',
        operator: 'Colombo Metro',
        rating: 4.0,
        amenities: ['WiFi', 'AC', 'Accessibility features'],
        availableSeats: 120
      },
      {
        id: 4,
        name: 'SriLankan Airlines UL307',
        type: 'flight',
        from: 'Colombo',
        to: 'Jaffna',
        departure: '14:30',
        arrival: '15:45',
        price: 8500,
        status: 'upcoming',
        description: 'Domestic flight service with meal and entertainment',
        image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=400&h=250&fit=crop&crop=center',
        duration: '1h 15m',
        operator: 'SriLankan Airlines',
        rating: 4.3,
        amenities: ['Meal service', 'Entertainment', 'Baggage allowance'],
        availableSeats: 8
      },
      {
        id: 5,
        name: 'Sigiriya Rock Fortress',
        type: 'destination',
        destination: 'Sigiriya',
        status: 'popular',
        description: 'Ancient rock fortress and UNESCO World Heritage site with stunning frescoes',
        image: 'https://upload.wikimedia.org/wikipedia/commons/4/4c/Beauty_of_Sigiriya_by_Binuka.jpg',
        rating: 4.8,
        amenities: ['Guided tours', 'Museum', 'Parking'],
        price: 30
      },
      {
        id: 6,
        name: 'Ella Nine Arches Bridge',
        type: 'destination',
        destination: 'Ella',
        status: 'popular',
        description: 'Famous railway bridge surrounded by lush tea plantations and hills',
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQaOvW5TrV0omFa0I3wHPuBY_CMxv2GQJgbxA&s',
        rating: 4.6,
        amenities: ['Hiking trails', 'Viewpoints', 'Tea estate tours'],
        price: 0
      },
      {
        id: 7,
        name: 'Night Express 205',
        type: 'bus',
        from: 'Colombo',
        to: 'Jaffna',
        departure: '22:00',
        arrival: '05:30',
        price: 450,
        status: 'active',
        description: 'Overnight sleeper bus with comfortable berths',
        image: 'https://ncgexpress.lk/wp-content/uploads/2024/05/colombo-jaffna-87-ncg-express-1200x675.webp',
        duration: '7h 30m',
        operator: 'National Transport Commission',
        rating: 4.1,
        amenities: ['Sleeper berths', 'AC', 'Reading lights', 'Blankets'],
        availableSeats: 6
      },
      {
        id: 8,
        name: 'Hill Country Train',
        type: 'train',
        from: 'Kandy ',
        to: 'Ella',
        departure: '08:45',
        arrival: '15:00',
        price: 300,
        status: 'active',
        description: 'Scenic mountain railway through tea country',
        image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpx-_euPf0c4JnISB3LlE-23PvTApt5Ay-SQ&s',
        duration: '6h 15m',
        operator: 'Sri Lanka Railways',
        rating: 4.7,
        amenities: ['Open windows', 'Scenic views', 'Local snacks'],
        availableSeats: 25
      }
    ];
  }

  private getMockRoutes(transportId: number): any[] {
    // Return mock route data based on transport ID
    const routeMap: { [key: number]: any[] } = {
      1: [ // Express Bus 101
        { id: '1', name: 'Colombo - Pettah', departureTime: '08:00', arrivalTime: '08:00', platform: 'Bay 1' },
        { id: '2', name: 'Kelaniya', departureTime: '08:15', arrivalTime: '08:20', platform: null },
        { id: '3', name: 'Kadawatha', departureTime: '08:35', arrivalTime: '08:40', platform: null },
        { id: '4', name: 'Veyangoda', departureTime: '09:00', arrivalTime: '09:05', platform: null },
        { id: '5', name: 'Polgahawela', departureTime: '09:45', arrivalTime: '09:50', platform: null },
        { id: '6', name: 'Kurunegala', departureTime: '10:30', arrivalTime: '10:40', platform: null },
        { id: '7', name: 'Kandy', departureTime: '11:30', arrivalTime: '11:30', platform: 'Bay 3' },
      ],
      2: [ // Blue Line Train
        { id: '1', name: 'Colombo Fort', departureTime: '06:45', arrivalTime: '06:45', platform: 'Platform 1' },
        { id: '2', name: 'Bambalapitiya', departureTime: '06:55', arrivalTime: '06:56', platform: 'Platform 1' },
        { id: '3', name: 'Wellawatte', departureTime: '07:05', arrivalTime: '07:06', platform: 'Platform 1' },
        { id: '4', name: 'Dehiwala', departureTime: '07:15', arrivalTime: '07:16', platform: 'Platform 1' },
        { id: '5', name: 'Mount Lavinia', departureTime: '07:25', arrivalTime: '07:27', platform: 'Platform 1' },
        { id: '6', name: 'Kalutara South', departureTime: '08:00', arrivalTime: '08:02', platform: 'Platform 1' },
        { id: '7', name: 'Beruwala', departureTime: '08:25', arrivalTime: '08:26', platform: 'Platform 1' },
        { id: '8', name: 'Bentota', departureTime: '08:40', arrivalTime: '08:41', platform: 'Platform 1' },
        { id: '9', name: 'Galle', departureTime: '09:15', arrivalTime: '09:15', platform: 'Platform 2' },
      ]
    };

    return routeMap[transportId] || [];
  }
}

// Export singleton instance
export const transportService = new TransportService();
export default transportService;