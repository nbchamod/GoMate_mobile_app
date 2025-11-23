import { useTheme, useThemedStyles } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { cancelBooking, clearBookingError, fetchUserBookings } from '@/store/slices/bookingSlice';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
    ActivityIndicator,
    Alert,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function BookingsScreen() {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  
  const { bookings, isLoading, error } = useAppSelector((state) => state.booking);
  const { user } = useAppSelector((state) => state.auth);

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    if (error) {
      Alert.alert('Error', error);
      dispatch(clearBookingError());
    }
  }, [error]);

  const loadBookings = () => {
    dispatch(fetchUserBookings());
  };

  const handleCancelBooking = (bookingId: string, bookingName: string) => {
    Alert.alert(
      'Cancel Booking',
      `Are you sure you want to cancel your booking for ${bookingName}?`,
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => {
            dispatch(cancelBooking(bookingId));
          }
        }
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return '#34C759';
      case 'cancelled':
        return '#FF3B30';
      case 'completed':
        return '#007AFF';
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'check-circle';
      case 'cancelled':
        return 'x-circle';
      case 'completed':
        return 'clock';
      default:
        return 'circle';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const renderBookingCard = (booking: any) => (
    <View key={booking._id} style={styles.bookingCard}>
      <View style={styles.bookingHeader}>
        <View style={styles.transportInfo}>
          <Text style={styles.transportName}>{booking.transport.name}</Text>
          <Text style={styles.transportRoute}>
            {booking.transport.from} → {booking.transport.to}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(booking.status) }]}>
          <Feather 
            name={getStatusIcon(booking.status)} 
            size={12} 
            color="#FFFFFF" 
          />
          <Text style={styles.statusText}>
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </Text>
        </View>
      </View>

      <View style={styles.bookingDetails}>
        <View style={styles.detailRow}>
          <Feather name="calendar" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.detailText}>
            Travel Date: {formatDate(booking.date)}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Feather name="users" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.detailText}>
            {booking.passengers} passenger{booking.passengers > 1 ? 's' : ''}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Feather name="phone" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.detailText}>
            Contact: {booking.contactNumber}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Feather name="hash" size={16} color={theme.colors.textSecondary} />
          <Text style={styles.detailText}>
            Reference: {booking.bookingReference}
          </Text>
        </View>

        {booking.specialRequests && (
          <View style={styles.detailRow}>
            <Feather name="message-circle" size={16} color={theme.colors.textSecondary} />
            <Text style={styles.detailText}>
              Note: {booking.specialRequests}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.bookingFooter}>
        <View style={styles.priceContainer}>
          <Text style={styles.totalPrice}>LKR {booking.totalPrice.toLocaleString()}</Text>
          <Text style={styles.bookedDate}>
            Booked on {formatDate(booking.createdAt)}
          </Text>
        </View>
        
        {booking.status === 'confirmed' && (
          <TouchableOpacity 
            style={styles.cancelButton}
            onPress={() => handleCancelBooking(booking._id, booking.transport.name)}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  if (isLoading && bookings.length === 0) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading your bookings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Feather name="arrow-left" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Bookings</Text>
        <TouchableOpacity onPress={loadBookings}>
          <Feather name="refresh-cw" size={24} color={theme.colors.text} />
        </TouchableOpacity>
      </View>

      {bookings.length === 0 ? (
        <ScrollView 
          contentContainerStyle={styles.emptyContainer}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={loadBookings} />
          }
        >
          <Feather name="calendar" size={64} color={theme.colors.textSecondary} />
          <Text style={styles.emptyTitle}>No bookings yet</Text>
          <Text style={styles.emptyMessage}>
            Start planning your journey and book your first transport!
          </Text>
          <TouchableOpacity 
            style={styles.exploreButton}
            onPress={() => router.replace('/(tabs)')}
          >
            <Text style={styles.exploreButtonText}>Explore Transports</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <ScrollView 
          style={styles.scrollView}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={loadBookings} />
          }
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.bookingsList}>
            <Text style={styles.sectionTitle}>
              {bookings.length} booking{bookings.length > 1 ? 's' : ''}
            </Text>
            {bookings.map(renderBookingCard)}
          </View>
          
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  backButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: theme.colors.text,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  scrollView: {
    flex: 1,
  },
  bookingsList: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 16,
  },
  bookingCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  transportInfo: {
    flex: 1,
  },
  transportName: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
  },
  transportRoute: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bookingDetails: {
    gap: 8,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: theme.colors.text,
    flex: 1,
  },
  bookingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  priceContainer: {
    flex: 1,
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 2,
  },
  bookedDate: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  cancelButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: 24,
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  exploreButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
  },
  exploreButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});