import { useTheme, useThemedStyles } from '@/hooks/use-theme';
import { useAppSelector } from '@/store/hooks';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function BookingScreen() {
  const { theme } = useTheme();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  
  const { items } = useAppSelector((state) => state.transport);
  const { user } = useAppSelector((state) => state.auth);
  
  const item = items.find(item => item.id === parseInt(id as string));
  
  const [bookingData, setBookingData] = useState({
    passengers: '1',
    date: new Date().toISOString().split('T')[0],
    contactNumber: user?.email || '',
    specialRequests: '',
  });

  const [isLoading, setIsLoading] = useState(false);

  if (!item) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={48} color={theme.colors.error} />
          <Text style={styles.errorTitle}>Item not found</Text>
          <Text style={styles.errorMessage}>The requested item could not be found.</Text>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Text style={[styles.backButtonText, { color: theme.colors.primary }]}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const handleBooking = async () => {
    try {
      console.log('🔥 BOOKING BUTTON CLICKED!');
      console.log('Current user:', user);
      console.log('Current item:', item);
      console.log('Booking data:', bookingData);
      
      // Validation
      if (!bookingData.passengers || parseInt(bookingData.passengers) < 1) {
        Alert.alert('Error', 'Please enter a valid number of passengers');
        return;
      }

      if (!bookingData.contactNumber) {
        Alert.alert('Error', 'Please enter your contact number');
        return;
      }

      setIsLoading(true);

      // Get the correct token
      const token = await AsyncStorage.getItem('auth_token');
      if (!token) {
        Alert.alert('Authentication Error', 'Please login again to continue.');
        setIsLoading(false);
        return;
      }

      const bookingPayload = {
        transportId: item.id.toString(),
        passengers: parseInt(bookingData.passengers),
        date: bookingData.date,
        contactNumber: bookingData.contactNumber,
        specialRequests: bookingData.specialRequests,
      };

      console.log('Booking payload:', bookingPayload);
      console.log('Using token (first 20 chars):', token.substring(0, 20) + '...');
      
      const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001';
      console.log('API URL:', apiUrl);

      const response = await fetch(`${apiUrl}/api/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(bookingPayload),
      });

      console.log('Response status:', response.status);
      
      const responseText = await response.text();
      console.log('Raw response:', responseText);
      
      let result;
      try {
        result = JSON.parse(responseText);
      } catch (parseError) {
        console.error('JSON parse error:', parseError);
        throw new Error(`Invalid response format: ${responseText}`);
      }
      
      console.log('Parsed response:', result);

      if (response.ok && result.success) {
        const bookingRef = result.data?.booking?.bookingReference || 'Generated';
        Alert.alert(
          'Booking Successful! 🎉',
          `Your booking for ${item.name} has been confirmed.\n\nBooking Reference: ${bookingRef}\nPassengers: ${bookingData.passengers}\nDate: ${bookingData.date}\nContact: ${bookingData.contactNumber}`,
          [
            {
              text: 'Back to Home',
              onPress: () => router.replace('/(tabs)'),
            }
          ]
        );
      } else {
        const errorMsg = result?.message || result?.error || `HTTP ${response.status}: ${response.statusText}`;
        console.error('Booking failed:', errorMsg);
        throw new Error(errorMsg);
      }
    } catch (error: any) {
      console.error('Booking error:', error);
      Alert.alert(
        'Booking Failed',
        `Unable to create booking: ${error.message}\n\nPlease check your internet connection and try again.`,
        [
          { text: 'OK' }
        ]
      );
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Feather name="arrow-left" size={24} color={theme.colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Book Now</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Transport Info */}
        <View style={styles.transportCard}>
          <Text style={styles.transportName}>{item.name}</Text>
          <Text style={styles.transportRoute}>{item.from} → {item.to}</Text>
          {item.departure && (
            <Text style={styles.transportTime}>Departure: {item.departure}</Text>
          )}
          {item.price && (
            <Text style={styles.transportPrice}>Price: LKR {item.price} per person</Text>
          )}
        </View>

        {/* Booking Form */}
        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Booking Details</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Number of Passengers</Text>
            <TextInput
              style={styles.input}
              value={bookingData.passengers}
              onChangeText={(text) => setBookingData(prev => ({ ...prev, passengers: text }))}
              keyboardType="numeric"
              placeholder="1"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Travel Date</Text>
            <TextInput
              style={styles.input}
              value={bookingData.date}
              onChangeText={(text) => setBookingData(prev => ({ ...prev, date: text }))}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Contact Number/Email</Text>
            <TextInput
              style={styles.input}
              value={bookingData.contactNumber}
              onChangeText={(text) => setBookingData(prev => ({ ...prev, contactNumber: text }))}
              placeholder="Your contact information"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Special Requests (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={bookingData.specialRequests}
              onChangeText={(text) => setBookingData(prev => ({ ...prev, specialRequests: text }))}
              placeholder="Any special requirements or requests..."
              placeholderTextColor={theme.colors.textSecondary}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Total Cost */}
          {item.price && (
            <View style={styles.totalCard}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Price per person:</Text>
                <Text style={styles.totalValue}>LKR {item.price}</Text>
              </View>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Passengers:</Text>
                <Text style={styles.totalValue}>×{bookingData.passengers || 1}</Text>
              </View>
              <View style={[styles.totalRow, styles.totalFinal]}>
                <Text style={styles.totalFinalLabel}>Total Amount:</Text>
                <Text style={styles.totalFinalValue}>
                  LKR {(parseInt(bookingData.passengers || '1') * (typeof item.price === 'string' ? parseInt(item.price) : item.price || 0)).toLocaleString()}
                </Text>
              </View>
            </View>
          )}

        {/* Booking Button */}
        <View style={{ paddingHorizontal: 20, paddingBottom: 40 }}>
          <TouchableOpacity 
            style={[
              styles.bookButton, 
              isLoading && { opacity: 0.6 }
            ]}
            onPress={handleBooking}
            disabled={isLoading}
            activeOpacity={0.7}
          >
            <Text style={styles.bookButtonText}>
              {isLoading ? 'Processing...' : 'Confirm Booking'}
            </Text>
            {!isLoading && <Feather name="check" size={20} color="#FFFFFF" style={{ marginLeft: 8 }} />}
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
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
  transportCard: {
    margin: 20,
    padding: 20,
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  transportName: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 8,
  },
  transportRoute: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  transportTime: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  transportPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  form: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },
  input: {
    backgroundColor: theme.colors.card,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: theme.colors.text,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  totalCard: {
    margin: 20,
    padding: 20,
    backgroundColor: theme.colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  totalValue: {
    fontSize: 16,
    color: theme.colors.text,
  },
  totalFinal: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  totalFinalLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
  },
  totalFinalValue: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  bookButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});