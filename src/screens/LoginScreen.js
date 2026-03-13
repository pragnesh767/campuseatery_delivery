import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import apiClient from '../api/client';
import * as SecureStore from 'expo-secure-store';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in both fields');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const payload = `username=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;
      // Assuming a specific rider login endpoint exists, otherwise fallback to global /auth/login
      const res = await apiClient.post('/auth/login', payload, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
      
      await SecureStore.setItemAsync('token', res.data.access_token);
      setLoading(false);
      navigation.replace('Deliveries');
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.detail || 'Invalid credentials');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bgDark">
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
        <ScrollView contentContainerStyle={{flexGrow: 1, justifyContent: 'center', paddingHorizontal: 32}}>
          <View className="items-center mb-10">
            <Text className="text-primary text-4xl font-extrabold mb-2">Campus Eatery</Text>
            <Text className="text-textMuted text-base">Delivery Agent Network</Text>
          </View>

          <View className="mb-4">
            <Text className="text-textMuted mb-2">Delivery Agent ID</Text>
            <TextInput 
              className="bg-bgCard text-textLight px-4 py-3 rounded-xl border border-borderDark focus:border-primary"
              placeholder="rider@university.ac.in"
              placeholderTextColor="#a1a1aa"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
            />
          </View>

          <View className="mb-6">
            <Text className="text-textMuted mb-2">Password</Text>
            <TextInput 
              className="bg-bgCard text-textLight px-4 py-3 rounded-xl border border-borderDark focus:border-primary"
              placeholder="••••••••"
              placeholderTextColor="#a1a1aa"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          {error ? <Text className="text-red-500 text-center mb-4">{error}</Text> : null}

          <View className="bg-primary/10 border border-primary/20 rounded-xl p-4 mb-8">
            <Text className="text-textLight font-bold mb-2">Bank Account Verification Required</Text>
            <Text className="text-textMuted text-xs mb-3">To receive daily payouts, you must verify your bank account with a penny drop.</Text>
            <TouchableOpacity className="bg-bgCard border border-borderDark py-2 rounded-lg items-center">
              <Text className="text-primary font-bold text-sm">Verify Bank Account</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity 
            className={`bg-primary py-4 rounded-full items-center shadow-lg ${loading ? 'opacity-70' : ''}`}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
             <ActivityIndicator color="#fff" />
            ) : (
             <Text className="text-white font-bold text-lg">Start Shift</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
