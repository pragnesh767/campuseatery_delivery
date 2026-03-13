import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/LoginScreen';
import ActiveDeliveriesScreen from '../screens/ActiveDeliveriesScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator 
      initialRouteName="Login"
      screenOptions={{
        headerStyle: { backgroundColor: '#0a0a0b' },
        headerTintColor: '#fff',
        contentStyle: { backgroundColor: '#0a0a0b' }
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Deliveries" component={ActiveDeliveriesScreen} options={{ title: 'Agent Duty', headerBackVisible: false }} />
    </Stack.Navigator>
  );
}
