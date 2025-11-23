import { useTheme, useThemedStyles } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { logoutSync, logoutUser } from '@/store/slices/authSlice';
import { clearAllFavorites } from '@/store/slices/favoritesSlice';
import { setDarkMode, setSystemTheme } from '@/store/slices/themeSlice';
import { Feather } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native';

export default function ProfileScreen() {
  const { theme, isDarkMode, isSystemTheme } = useTheme();
  const systemColorScheme = useColorScheme();
  const { user } = useAppSelector((state) => state.auth);
  const { items: favoriteItems } = useAppSelector((state) => state.favorites);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const styles = useThemedStyles(createStyles);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Starting logout process...');
              
              // Immediately clear Redux state
              dispatch(logoutSync());
              console.log('Redux state cleared synchronously');
              
              // Clear all auth data from AsyncStorage using correct keys
              await AsyncStorage.multiRemove(['auth_token', 'refresh_token', 'user_data']);
              console.log('AsyncStorage cleared');
              
              // Try to call API logout in background (don't wait for it)
              dispatch(logoutUser()).catch((error) => {
                console.log('API logout failed, but continuing with local logout:', error);
              });
              
              console.log('Navigating to login...');
              router.replace('/login');
              
            } catch (error) {
              console.error('Logout error:', error);
              
              // Force clear everything
              dispatch(logoutSync());
              try {
                await AsyncStorage.clear(); // Clear all storage as fallback
              } catch (e) {
                console.error('Failed to clear storage:', e);
              }
              
              // Force navigate to login
              router.replace('/login');
            }
          },
        },
      ]
    );
  };

  const handleClearFavorites = () => {
    Alert.alert(
      'Clear Favorites',
      'Are you sure you want to remove all your favorite transport items?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: () => {
            dispatch(clearAllFavorites());
          },
        },
      ]
    );
  };

  const handleThemeChange = (value: boolean) => {
    dispatch(setDarkMode(value));
  };

  const handleSystemThemeToggle = (value: boolean) => {
    if (value) {
      const systemIsDark = systemColorScheme === 'dark';
      dispatch(setSystemTheme(systemIsDark));
    } else {
      dispatch(setDarkMode(isDarkMode));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.avatarContainer}>
            <Feather name="user" size={40} color={theme.colors.primary} />
          </View>
          <Text style={styles.userName}>{user ? `${user.firstName} ${user.lastName}` : 'User'}</Text>
          <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{favoriteItems.length}</Text>
            <Text style={styles.statLabel}>Favorites</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Trips</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>5</Text>
            <Text style={styles.statLabel}>Reviews</Text>
          </View>
        </View>

        {/* Settings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appearance</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Feather name="smartphone" size={20} color={theme.colors.text} />
              <Text style={styles.settingText}>Use System Theme</Text>
            </View>
            <Switch
              value={isSystemTheme}
              onValueChange={handleSystemThemeToggle}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={isSystemTheme ? theme.colors.surface : theme.colors.textSecondary}
            />
          </View>

          {!isSystemTheme && (
            <View style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <Feather name={isDarkMode ? "moon" : "sun"} size={20} color={theme.colors.text} />
                <Text style={styles.settingText}>Dark Mode</Text>
              </View>
              <Switch
                value={isDarkMode}
                onValueChange={handleThemeChange}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
                thumbColor={isDarkMode ? theme.colors.surface : theme.colors.textSecondary}
              />
            </View>
          )}
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => router.push('/edit-profile' as any)}
          >
            <View style={styles.settingLeft}>
              <Feather name="edit" size={20} color={theme.colors.text} />
              <Text style={styles.settingText}>Edit Profile</Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.settingItem}
            onPress={() => router.push('/bookings' as any)}
          >
            <View style={styles.settingLeft}>
              <Feather name="calendar" size={20} color={theme.colors.text} />
              <Text style={styles.settingText}>My Bookings</Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Feather name="bell" size={20} color={theme.colors.text} />
              <Text style={styles.settingText}>Notifications</Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Feather name="shield" size={20} color={theme.colors.text} />
              <Text style={styles.settingText}>Privacy & Security</Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Data Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data</Text>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={handleClearFavorites}
            disabled={favoriteItems.length === 0}
          >
            <View style={styles.settingLeft}>
              <Feather name="trash-2" size={20} color={favoriteItems.length > 0 ? theme.colors.error : theme.colors.textDisabled} />
              <Text style={[styles.settingText, favoriteItems.length === 0 && { color: theme.colors.textDisabled }]}>
                Clear Favorites
              </Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          
          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Feather name="help-circle" size={20} color={theme.colors.text} />
              <Text style={styles.settingText}>Help & Support</Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <Feather name="info" size={20} color={theme.colors.text} />
              <Text style={styles.settingText}>About</Text>
            </View>
            <Feather name="chevron-right" size={20} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Logout Button
        <TouchableOpacity 
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Feather name="log-out" size={20} color={theme.colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity> */}

        {/* Debug Logout Button - Remove in production */}
        <TouchableOpacity 
          style={[styles.logoutButton, { borderColor: theme.colors.primary, marginTop: theme.spacing.sm }]}
          onPress={async () => {
            console.log('DEBUG: Direct logout started');
            dispatch(logoutSync());
            await AsyncStorage.multiRemove(['auth_token', 'refresh_token', 'user_data']);
            console.log('DEBUG: Storage cleared, navigating to login');
            router.replace('/login');
          }}
        >
          <Feather name="log-out" size={20} color={theme.colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme: any) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userName: {
    fontSize: theme.fontSize.lg,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  userEmail: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.lg,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: theme.fontSize.xl,
    fontWeight: theme.fontWeight.bold,
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs,
  },
  statLabel: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  section: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: theme.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xs,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.xs,
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.text,
    marginLeft: theme.spacing.md,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.surface,
    marginHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.error,
  },
  logoutText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.error,
    marginLeft: theme.spacing.sm,
    fontWeight: theme.fontWeight.medium,
  },
  bottomPadding: {
    height: theme.spacing.xl,
  },
});