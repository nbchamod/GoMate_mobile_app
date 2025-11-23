import { useTheme, useThemedStyles } from '@/hooks/use-theme';
import type { TransportItem } from '@/services/types';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { addToFavorites, loadFavorites, removeFromFavorites } from '@/store/slices/favoritesSlice';
import { toggleTheme } from '@/store/slices/themeSlice';
import { fetchTransportData, setSearchQuery, setSelectedType } from '@/store/slices/transportSlice';
import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
  Dimensions,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const { width } = Dimensions.get('window');

const FILTER_OPTIONS = [
  { key: 'all', label: 'All', icon: 'grid' },
  { key: 'bus', label: 'Bus', icon: 'truck' },
  { key: 'train', label: 'Train', icon: 'navigation' },
  { key: 'metro', label: 'Metro', icon: 'zap' },
  { key: 'flight', label: 'Flight', icon: 'plane' },
  { key: 'destination', label: 'Places', icon: 'map-pin' },
];

export default function HomeScreen() {
  const { theme } = useTheme();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const styles = useThemedStyles(createStyles);
  
  const { filteredItems, isLoading, error, searchQuery, selectedType } = useAppSelector(
    (state) => state.transport
  );
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);
  const { items: favoriteItems } = useAppSelector((state) => state.favorites);
  const { isDarkMode } = useAppSelector((state) => state.theme);

  useEffect(() => {
    dispatch(fetchTransportData());
    if (isAuthenticated) {
      dispatch(loadFavorites());
    }
  }, [dispatch, isAuthenticated]);

  const handleRefresh = () => {
    dispatch(fetchTransportData());
    if (isAuthenticated) {
      dispatch(loadFavorites());
    }
  };

  const handleSearch = (query: string) => {
    dispatch(setSearchQuery(query));
  };

  const handleFilterPress = (type: string) => {
    dispatch(setSelectedType(type));
  };

  const handleItemPress = (item: TransportItem) => {
    router.push({
      pathname: '/details',
      params: { id: item.id.toString() }
    } as any);
  };

  const handleFavoritePress = (item: TransportItem) => {
    const isFavorite = favoriteItems.some(fav => fav.transport.id === item.id);
    if (isFavorite) {
      dispatch(removeFromFavorites(item.id));
    } else {
      dispatch(addToFavorites(item));
    }
  };

  const handleThemeToggle = () => {
    dispatch(toggleTheme());
  };

  const renderFilterItem = ({ item: filter }: { item: typeof FILTER_OPTIONS[0] }) => (
    <TouchableOpacity
      style={[
        styles.filterItem,
        selectedType === filter.key && styles.filterItemActive,
      ]}
      onPress={() => handleFilterPress(filter.key)}
    >
      <Feather 
        name={filter.icon as any} 
        size={18} 
        color={selectedType === filter.key ? theme.colors.surface : theme.colors.primary} 
      />
      <Text style={[
        styles.filterText,
        selectedType === filter.key && styles.filterTextActive,
      ]}>
        {filter.label}
      </Text>
    </TouchableOpacity>
  );

  const renderTransportItem = ({ item }: { item: TransportItem }) => {
    const isFavorite = favoriteItems.some(fav => fav.transport.id === item.id);
    
    return (
      <TouchableOpacity style={styles.card} onPress={() => handleItemPress(item)}>
        <Image
          source={{ uri: item.image }}
          style={styles.cardImage}
          contentFit="cover"
        />
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => handleFavoritePress(item)}
        >
          <Feather
            name={isFavorite ? 'heart' : 'heart'}
            size={20}
            color={isFavorite ? '#FF3B30' : '#FFF'}
            style={{ opacity: isFavorite ? 1 : 0.8 }}
          />
        </TouchableOpacity>
        
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
              <Text style={styles.statusText}>{item.status}</Text>
            </View>
          </View>
          
          <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
          
          <View style={styles.itemDetails}>
            {item.type === 'destination' ? (
              <View style={styles.destinationInfo}>
                <Feather name="map-pin" size={16} color="#007AFF" />
                <Text style={styles.location}>{item.destination}</Text>
                {item.rating && (
                  <View style={styles.rating}>
                    <Feather name="star" size={14} color="#FFD700" />
                    <Text style={styles.ratingText}>{item.rating}</Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.routeInfo}>
                <Text style={styles.route}>{item.from} → {item.to}</Text>
                <View style={styles.timePrice}>
                  {item.departure && (
                    <Text style={styles.time}>{item.departure}</Text>
                  )}
                  {item.price && (
                    <Text style={styles.price}>LKR {item.price}</Text>
                  )}
                </View>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderNavigationHeader = () => (
    <View style={styles.navigationHeader}>
      <Text style={styles.appTitle}>GoMate</Text>
      <TouchableOpacity 
        style={styles.themeToggle} 
        onPress={handleThemeToggle}
      >
        <Feather 
          name={isDarkMode ? 'sun' : 'moon'} 
          size={24} 
          color={theme.colors.text}
        />
      </TouchableOpacity>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <Text style={styles.greeting}>
        Hello {user?.firstName}!
      </Text>
      <Text style={styles.subtitle}>
        Where would you like to go today?
      </Text>
      
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Feather name="search" size={20} color={theme.colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search destinations or transport..."
          placeholderTextColor={theme.colors.textSecondary}
          value={searchQuery}
          onChangeText={handleSearch}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <Feather name="x" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>
      
      {/* Filter Options */}
      <FlatList
        data={FILTER_OPTIONS}
        renderItem={renderFilterItem}
        keyExtractor={(item) => item.key}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterContainer}
      />
    </View>
  );

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Feather name="alert-circle" size={48} color={theme.colors.error} />
          <Text style={styles.errorTitle}>Something went wrong</Text>
          <Text style={styles.errorMessage}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {renderNavigationHeader()}
      <FlatList
        ListHeaderComponent={renderHeader}
        data={filteredItems}
        renderItem={renderTransportItem}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} />
        }
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active':
      return '#34C759';
    case 'delayed':
      return '#FF9500';
    case 'cancelled':
      return '#FF3B30';
    case 'popular':
      return '#007AFF';
    case 'upcoming':
      return '#5856D6';
    default:
      return '#8E8E93';
  }
};

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  navigationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  appTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  themeToggle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  listContainer: {
    paddingBottom: 20,
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
    color: theme.colors.text,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    color: theme.colors.textSecondary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 48,
    borderRadius: 12,
    marginBottom: 20,
    backgroundColor: theme.colors.surface,
    shadowColor: theme.colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
    color: theme.colors.text,
  },
  filterContainer: {
    paddingRight: 20,
  },
  filterItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  filterItemActive: {
    backgroundColor: theme.colors.primary,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
    color: theme.colors.primary,
  },
  filterTextActive: {
    color: 'white',
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: 180,
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  description: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 12,
    lineHeight: 20,
  },
  itemDetails: {
    marginTop: 8,
  },
  destinationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  location: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    marginLeft: 4,
    flex: 1,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '500',
    marginLeft: 4,
  },
  routeInfo: {
    flex: 1,
  },
  route: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '500',
    marginBottom: 4,
  },
  timePrice: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  time: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  price: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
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
  retryButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
