import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  TextInput,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { clearCart } from '../redux/cartSlice';
import { RootState } from '../redux/store';
import { createOrder } from '../services/orders-service';
import * as Location from 'expo-location';

type CheckoutScreenProps = {
  navigation: any;
  route: any;
};

export const CheckoutScreen: React.FC<CheckoutScreenProps> = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { items, totalPrice, venueId } = useSelector((state: RootState) => state.cart);
  const userId = useSelector((state: RootState) => state.auth.user?.id);

  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash' | 'wallet'>('card');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  // Get user's current location
  const getCurrentLocation = async () => {
    try {
      // Check if running on web
      if (Platform.OS === 'web') {
        // Use browser's Geolocation API
        return new Promise((resolve, reject) => {
          if (!navigator.geolocation) {
            // Fallback: use mock location for demo
            console.warn('Geolocation not available, using mock location');
            setLocation({
              latitude: 40.7128,
              longitude: -74.0060,
            });
            resolve(null);
            return;
          }

          navigator.geolocation.getCurrentPosition(
            (position) => {
              setLocation({
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
              });
              console.log('Location obtained:', position.coords);
              resolve(null);
            },
            (error) => {
              console.warn('Geolocation error, using mock location:', error);
              // Fallback: use mock location for demo
              setLocation({
                latitude: 40.7128,
                longitude: -74.0060,
              });
              resolve(null);
            }
          );
        });
      } else {
        // Native mobile - use expo-location
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Location permission is required for delivery');
          return;
        }

        const loc = await Location.getCurrentPositionAsync({});
        setLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
      }
    } catch (error) {
      console.error('Error getting location:', error);
      // Fallback: use mock location for demo
      setLocation({
        latitude: 40.7128,
        longitude: -74.0060,
      });
    }
  };

  React.useEffect(() => {
    getCurrentLocation();
  }, []);

  const handlePlaceOrder = async () => {
    console.log('Place order clicked - Checking prerequisites...');
    console.log('userId:', userId);
    console.log('venueId:', venueId);
    console.log('location:', location);
    console.log('items:', items);

    if (!userId || !venueId || !location) {
      const missing = [];
      if (!userId) missing.push('User ID');
      if (!venueId) missing.push('Venue ID');
      if (!location) missing.push('Location');
      
      Alert.alert('Error', `Missing required information: ${missing.join(', ')}`);
      return;
    }

    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Please add items to your cart');
      return;
    }

    setIsLoading(true);

    try {
      console.log('Creating order...');
      const orderItems = items.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        price: item.price,
      }));

      const order = await createOrder({
        customerId: userId,
        venueId,
        items: orderItems,
        totalPrice,
        paymentMethod,
        customerLatitude: location.latitude,
        customerLongitude: location.longitude,
        specialInstructions: specialInstructions || undefined,
      });

      console.log('Order created successfully:', order);

      // Clear cart after successful order
      dispatch(clearCart());

      Alert.alert('Order Placed Successfully!', `Order ID: ${order.id}`, [
        {
          text: 'View Order',
          onPress: () => {
            navigation.navigate('OrderDetail', { orderId: order.id });
          },
        },
        {
          text: 'Back to Home',
          onPress: () => {
            navigation.navigate('Home');
          },
        },
      ]);
    } catch (error) {
      console.error('Error placing order:', error);
      Alert.alert('Order Failed', `Could not place your order: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const deliveryFee = 2.0;
  const finalTotal = totalPrice + deliveryFee;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order Summary</Text>
        <View style={styles.summaryCard}>
          {items.map((item) => (
            <View key={item.productId} style={styles.summaryItem}>
              <Text style={styles.summaryItemName}>
                {item.productName} × {item.quantity}
              </Text>
              <Text style={styles.summaryItemPrice}>
                ${(item.price * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal:</Text>
            <Text style={styles.totalAmount}>${totalPrice.toFixed(2)}</Text>
          </View>

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Delivery Fee:</Text>
            <Text style={styles.totalAmount}>${deliveryFee.toFixed(2)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.grandTotalLabel}>Total:</Text>
            <Text style={styles.grandTotalAmount}>${finalTotal.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Payment Method</Text>
        <View style={styles.paymentOptions}>
          {(['card', 'cash', 'wallet'] as const).map((method) => (
            <TouchableOpacity
              key={method}
              style={[
                styles.paymentOption,
                paymentMethod === method && styles.paymentOptionActive,
              ]}
              onPress={() => setPaymentMethod(method)}
            >
              <View
                style={[
                  styles.radioButton,
                  paymentMethod === method && styles.radioButtonActive,
                ]}
              />
              <Text
                style={[
                  styles.paymentOptionText,
                  paymentMethod === method && styles.paymentOptionTextActive,
                ]}
              >
                {method.charAt(0).toUpperCase() + method.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Special Instructions</Text>
        <TextInput
          style={styles.instructionsInput}
          placeholder="Add any special requests (optional)"
          placeholderTextColor="#999"
          value={specialInstructions}
          onChangeText={setSpecialInstructions}
          multiline={true}
          numberOfLines={4}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Delivery Location</Text>
        <View style={styles.locationCard}>
          {location ? (
            <>
              <Text style={styles.locationLabel}>Latitude: {location.latitude.toFixed(4)}</Text>
              <Text style={styles.locationLabel}>Longitude: {location.longitude.toFixed(4)}</Text>
              <TouchableOpacity
                style={styles.updateLocationButton}
                onPress={getCurrentLocation}
              >
                <Text style={styles.updateLocationText}>Update Location</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <ActivityIndicator color="#007AFF" />
              <Text style={styles.locationLabel}>Getting your location...</Text>
            </>
          )}
        </View>
      </View>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.placeOrderButton, isLoading && styles.disabledButton]}
          onPress={handlePlaceOrder}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.placeOrderButtonText}>Place Order</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
          disabled={isLoading}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f0f0f',
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 18,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 14,
    color: '#fff',
    letterSpacing: 0.5,
  },
  summaryCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 14,
    padding: 16,
    shadowColor: '#667eea',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#333',
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  summaryItemName: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  summaryItemPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: '#667eea',
  },
  divider: {
    height: 1,
    backgroundColor: '#333',
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  totalLabel: {
    fontSize: 14,
    color: '#aaa',
    fontWeight: '500',
  },
  totalAmount: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  grandTotalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
  },
  grandTotalAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: '#667eea',
  },
  paymentOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  paymentOption: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 14,
    borderWidth: 2,
    borderColor: '#333',
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentOptionActive: {
    borderColor: '#667eea',
    backgroundColor: '#2a2545',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#555',
    marginRight: 10,
  },
  radioButtonActive: {
    borderColor: '#667eea',
    backgroundColor: '#667eea',
  },
  paymentOptionText: {
    fontSize: 13,
    color: '#888',
    fontWeight: '600',
  },
  paymentOptionTextActive: {
    color: '#667eea',
  },
  instructionsInput: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1.5,
    borderColor: '#333',
    fontSize: 14,
    color: '#fff',
    textAlignVertical: 'top',
  },
  locationCard: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#667eea',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#333',
  },
  locationLabel: {
    fontSize: 14,
    color: '#aaa',
    marginBottom: 10,
    fontWeight: '500',
  },
  updateLocationButton: {
    backgroundColor: '#667eea',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
    elevation: 3,
    shadowColor: '#667eea',
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  updateLocationText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    gap: 12,
  },
  placeOrderButton: {
    backgroundColor: '#34C759',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#34C759',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  placeOrderButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  disabledButton: {
    opacity: 0.6,
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#ff6b6b',
    borderRadius: 10,
  },
  cancelButtonText: {
    color: '#ff6b6b',
    fontSize: 14,
    fontWeight: '700',
  },
});

export default CheckoutScreen;
