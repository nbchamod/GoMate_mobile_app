import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginUser } from '@/store/slices/authSlice';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const router = useRouter();

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) newErrors.email = 'Email is required';
    else if (!emailRegex.test(email)) newErrors.email = 'Enter a valid email';

    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      const resultAction = await dispatch(loginUser({ email, password }));
      if (loginUser.fulfilled.match(resultAction)) router.replace('/(tabs)');
      else Alert.alert('Login Failed', resultAction.payload as string || 'Invalid credentials.');
    } catch {
      Alert.alert('Error', 'Unexpected error occured.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Header */}
          <View style={styles.header}>
            <Feather name="map-pin" size={58} color="#2563eb" />
            <Text style={styles.title}>GoMate</Text>
            <Text style={styles.subtitle}>Your Travel Companion</Text>
          </View>

          {/* Card Wrapper */}
          <View style={styles.card}>
            {/* Email Input */}
            <View style={styles.inputWrapper}>
              <Feather name="mail" size={20} color="#6b7280" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            {errors.email && <Text style={styles.error}>{errors.email}</Text>}

            {/* Password Input */}
            <View style={styles.inputWrapper}>
              <Feather name="lock" size={20} color="#6b7280" style={styles.icon} />
              <TextInput
                style={styles.input}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />

              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Feather
                  name={showPassword ? 'eye-off' : 'eye'}
                  size={20}
                  color="#6b7280"
                />
              </TouchableOpacity>
            </View>
            {errors.password && <Text style={styles.error}>{errors.password}</Text>}

            {error && <Text style={styles.error}>{error}</Text>}

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginBtn, isLoading && styles.disabledBtn]}
              onPress={handleLogin}
              disabled={isLoading}
            >
              <Text style={styles.loginText}>{isLoading ? 'Signing In...' : 'Sign In'}</Text>
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.dividerText}>or</Text>
              <View style={styles.line} />
            </View>

            {/* Register Button */}
            <TouchableOpacity style={styles.registerBtn} onPress={() => router.push('/register')}>
              <Text style={styles.registerText}>Create New Account</Text>
            </TouchableOpacity>
          </View>

          {/* Demo Credentials */}
          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Demo Login</Text>
            <Text style={styles.demoItem}>Email: demo@gomate.com</Text>
            <Text style={styles.demoItem}>Password: demo123</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ---------------- STYLES ----------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#eef2ff',
  },
  scroll: {
    paddingHorizontal: 24,
    paddingVertical: 30,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#1d4ed8',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 15,
    marginTop: 4,
    color: '#64748b',
  },

  /* Card */
  card: {
    backgroundColor: 'white',
    padding: 22,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },

  /* Inputs */
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 56,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  input: {
    flex: 1,
    fontSize: 16,
    marginLeft: 8,
    color: '#1e293b',
  },
  icon: {
    marginRight: 6,
  },
  error: {
    color: '#ef4444',
    marginBottom: 10,
    marginLeft: 4,
  },

  /* Buttons */
  loginBtn: {
    backgroundColor: '#2563eb',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 10,
  },
  disabledBtn: {
    backgroundColor: '#93c5fd',
  },
  loginText: {
    color: 'white',
    fontSize: 17,
    fontWeight: '600',
  },

  registerBtn: {
    borderWidth: 2,
    borderColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  registerText: {
    color: '#2563eb',
    fontSize: 16,
    fontWeight: '600',
  },

  /* Divider */
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerText: {
    paddingHorizontal: 12,
    color: '#64748b',
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#e2e8f0',
  },

  /* Demo Box */
  demoBox: {
    marginTop: 20,
    backgroundColor: '#e0f2fe',
    padding: 16,
    borderRadius: 12,
    borderLeftColor: '#0284c7',
    borderLeftWidth: 4,
  },
  demoTitle: {
    color: '#0369a1',
    fontWeight: 'bold',
    marginBottom: 6,
  },
  demoItem: {
    fontFamily: 'monospace',
    color: '#334155',
  },
});
