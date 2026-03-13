import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, SafeAreaView, TouchableOpacity, TextInput, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import apiClient from '../api/client';

export default function ActiveDeliveriesScreen() {
  const [assignments, setAssignments] = useState([]);
  const [isOnline, setIsOnline] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pins, setPins] = useState({});

  const fetchAssignments = async () => {
    try {
      const res = await apiClient.get('/delivery/active_orders/');
      setAssignments(res.data);
    } catch (err) {
      console.error('Failed to fetch assignments:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
    const interval = setInterval(fetchAssignments, 15000); // Poll every 15s
    return () => clearInterval(interval);
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAssignments();
  };

  const handleUpdateStatus = async (orderId, newStatus, pinCode = null) => {
    try {
      const payload = { status: newStatus };
      if (pinCode) {
        payload.pin_code = pinCode;
      }
      // Depending on backend design, delivery specific status updates might go to a different endpoint
      await apiClient.put(`/orders/${orderId}/status`, payload);
      
      if (newStatus === 'delivered') {
        Alert.alert('Success', 'Order successfully verified and delivered!');
        setPins(prev => {
          const newPins = {...prev};
          delete newPins[orderId];
          return newPins;
        });
      }
      
      fetchAssignments();
    } catch (err) {
      console.error('Status update failed', err);
      Alert.alert('Error', err.response?.data?.detail || 'Failed to update order status');
    }
  };

  const handlePinChange = (orderId, text) => {
    setPins(prev => ({...prev, [orderId]: text}));
  };

  // Filter out completely finished deliveries from active duty screen
  const activeAssignments = assignments.filter(a => a.status !== 'delivered');

  return (
    <SafeAreaView className="flex-1 bg-bgDark">
      <View className="px-5 py-4 border-b border-borderDark flex-row justify-between items-center bg-bgCard">
        <View>
          <Text className="text-textLight font-bold text-lg">Active Duty</Text>
          <Text className="text-primary font-bold mt-1">Wallet Balance: ₹450</Text>
        </View>
        <TouchableOpacity 
          className={`${isOnline ? 'bg-primary' : 'bg-borderDark'} px-4 py-2 rounded-full`}
          onPress={() => setIsOnline(!isOnline)}
        >
          <Text className="text-white font-bold text-sm">{isOnline ? 'Go Offline' : 'Go Online'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        className="flex-1 p-5"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2196f3" />}
      >
        {!isOnline ? (
           <View className="items-center justify-center py-20">
             <Text className="text-textMuted text-lg">You are currently offline.</Text>
             <Text className="text-textMuted text-sm mt-2">Go online to receive batched delivery routing.</Text>
           </View>
        ) : loading && !refreshing ? (
          <ActivityIndicator size="large" color="#2196f3" className="mt-10" />
        ) : (
          <>
            <Text className="text-textLight text-xl font-bold mb-4">Assigned Active Routing 📦</Text>
            
            {activeAssignments.length === 0 && (
              <Text className="text-textMuted italic mb-6">No current active assignments. Waiting for dispatcher...</Text>
            )}

            {activeAssignments.map(order => (
              <View key={order.id} className="bg-bgCard rounded-xl p-4 border border-primary/50 shadow-sm mb-4">
                <View className="flex-row justify-between mb-3 border-b border-borderDark pb-3">
                  <View>
                    <Text className="text-textLight font-bold text-lg">Order #{order.id}</Text>
                    <Text className="text-textMuted text-xs mt-1">Status: {order.status}</Text>
                  </View>
                  
                  {order.status === 'ready_for_pickup' && (
                    <TouchableOpacity 
                      className="bg-primary/20 px-3 py-1 rounded-full justify-center border border-primary/50"
                      onPress={() => handleUpdateStatus(order.id, 'picked_up')}
                    >
                      <Text className="text-primary font-bold text-xs">Confirm Pickup</Text>
                    </TouchableOpacity>
                  )}

                  {order.status === 'picked_up' && (
                    <Text className="text-green-500 font-bold text-sm mt-2">Food Picked Up ✓</Text>
                  )}
                </View>

                <View className="flex-row items-center gap-3 mb-4">
                  <TouchableOpacity className="bg-bgDark border border-borderDark p-3 rounded-full flex-row items-center justify-center flex-1">
                    <Text className="text-textLight font-bold text-xs">💬 Chat w/ Student</Text>
                  </TouchableOpacity>
                  <TouchableOpacity className="bg-bgDark border border-borderDark p-3 rounded-full flex-row items-center justify-center flex-1">
                    <Text className="text-textLight font-bold text-xs">📞 Call</Text>
                  </TouchableOpacity>
                </View>
                
                {order.status === 'picked_up' && (
                  <View>
                    <View className="bg-bgDark p-3 rounded-lg flex-row gap-2 mt-2 border border-borderDark">
                      <TextInput 
                        className="flex-1 text-textLight text-center tracking-[10px] text-lg font-bold"
                        placeholder="ENTER 4-DIGIT PIN"
                        placeholderTextColor="#a1a1aa"
                        keyboardType="numeric"
                        maxLength={4}
                        value={pins[order.id] || ''}
                        onChangeText={(text) => handlePinChange(order.id, text)}
                      />
                      <TouchableOpacity 
                        className={`px-4 rounded-lg justify-center ${pins[order.id]?.length === 4 ? 'bg-primary' : 'bg-borderDark'}`}
                        disabled={pins[order.id]?.length !== 4}
                        onPress={() => handleUpdateStatus(order.id, 'delivered', pins[order.id])}
                      >
                        <Text className="text-white font-bold">Verify & Deliver</Text>
                      </TouchableOpacity>
                    </View>
                    <Text className="text-textMuted text-center text-xs mt-2">Ask the student for their verification PIN.</Text>
                  </View>
                )}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
