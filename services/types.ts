// Type definitions for API responses and requests

// Common API Response structure
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Error Response
export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: any;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresIn: number;
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
}

// Transport Types
export interface TransportItem {
  id: number;
  name: string;
  type: 'bus' | 'train' | 'metro' | 'flight' | 'destination';
  from?: string;
  to?: string;
  departure?: string;
  arrival?: string;
  price?: number;
  status: 'active' | 'delayed' | 'cancelled' | 'popular' | 'upcoming';
  description: string;
  image: string;
  duration?: string;
  operator?: string;
  destination?: string;
  rating?: number;
  amenities?: string[];
  availableSeats?: number;
  route?: RouteStop[];
}

export interface RouteStop {
  id: string;
  name: string;
  arrivalTime?: string;
  departureTime?: string;
  platform?: string;
}

export interface TransportSearchRequest {
  query?: string;
  type?: string;
  from?: string;
  to?: string;
  date?: string;
  page?: number;
  limit?: number;
  sortBy?: 'price' | 'duration' | 'rating' | 'departure';
  sortOrder?: 'asc' | 'desc';
}

export interface TransportResponse {
  items: TransportItem[];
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

// Favorites Types
export interface FavoriteItem {
  id: string;
  userId: string;
  transportId: number;
  transport: TransportItem;
  createdAt: string;
}

export interface FavoriteRequest {
  transportId: number;
}

// Booking Types (for future implementation)
export interface BookingRequest {
  transportId: number;
  seats: number;
  passengerDetails: PassengerDetail[];
  paymentMethod: 'card' | 'mobile' | 'cash';
}

export interface PassengerDetail {
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  idNumber?: string;
}

export interface BookingResponse {
  id: string;
  bookingReference: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  totalAmount: number;
  transport: TransportItem;
  passengers: PassengerDetail[];
  createdAt: string;
}

// Notification Types (for future implementation)
export interface NotificationPreferences {
  pushEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  departureReminders: boolean;
  delayAlerts: boolean;
  promotions: boolean;
}