import { RootState } from '@/store';
import { logoutUser } from '@/store/slices/authSlice';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React from 'react';
import { Button, ScrollView, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

const AuthDebugger: React.FC = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, isLoading, error } = useSelector((state: RootState) => state.auth);
  const [storageData, setStorageData] = React.useState<any>({});

  const checkStorage = async () => {
    try {
      const userData = await AsyncStorage.getItem('@gomate_user_data');
      const token = await AsyncStorage.getItem('@gomate_token');
      const refreshToken = await AsyncStorage.getItem('@gomate_refresh_token');
      
      setStorageData({
        userData: userData ? JSON.parse(userData) : null,
        hasToken: !!token,
        hasRefreshToken: !!refreshToken,
      });
    } catch (error) {
      console.error('Error checking storage:', error);
    }
  };

  React.useEffect(() => {
    checkStorage();
  }, [user]);

  const handleLogout = () => {
    dispatch(logoutUser() as any);
  };

  return (
    <ScrollView style={{ flex: 1, padding: 20, backgroundColor: '#f5f5f5' }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
        Auth Debug Info
      </Text>
      
      <View style={{ backgroundColor: 'white', padding: 15, borderRadius: 8, marginBottom: 10 }}>
        <Text style={{ fontWeight: 'bold' }}>Redux State:</Text>
        <Text>Is Authenticated: {isAuthenticated ? 'Yes' : 'No'}</Text>
        <Text>Is Loading: {isLoading ? 'Yes' : 'No'}</Text>
        <Text>Error: {error || 'None'}</Text>
        <Text>User: {user ? user.email : 'None'}</Text>
        {user && (
          <Text>User ID: {user.id}</Text>
        )}
      </View>

      <View style={{ backgroundColor: 'white', padding: 15, borderRadius: 8, marginBottom: 10 }}>
        <Text style={{ fontWeight: 'bold' }}>Storage Data:</Text>
        <Text>Has Token: {storageData.hasToken ? 'Yes' : 'No'}</Text>
        <Text>Has Refresh Token: {storageData.hasRefreshToken ? 'Yes' : 'No'}</Text>
        <Text>Stored User: {storageData.userData ? storageData.userData.email : 'None'}</Text>
      </View>

      <Button title="Refresh Storage Data" onPress={checkStorage} />
      <View style={{ marginTop: 10 }}>
        <Button title="Logout" onPress={handleLogout} />
      </View>
    </ScrollView>
  );
};

export default AuthDebugger;