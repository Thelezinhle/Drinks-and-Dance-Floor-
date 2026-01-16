import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ActivityIndicator, View } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../redux/store';

// Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreenDashboard from '../screens/HomeScreen_Dashboard';
import OrdersListScreen from '../screens/OrdersListScreen';
import CreateOrderScreen from '../screens/CreateOrderScreen';
import OrderDetailScreen from '../screens/OrderDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProductsScreen from '../screens/ProductsScreen';
import CartScreen from '../screens/CartScreen';
import CheckoutScreen from '../screens/CheckoutScreen';

const Stack = createStackNavigator();

const AuthNavigator = () => (
    <Stack.Navigator
        screenOptions={{
            headerShown: false,
            animationEnabled: true,
        }}
    >
        <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ animationEnabled: false }}
        />
        <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ animationEnabled: false }}
        />
    </Stack.Navigator>
);

const MainNavigator = () => (
    <Stack.Navigator
        screenOptions={{
            headerShown: true,
            headerBackTitle: 'Back',
        }}
    >
        <Stack.Screen
            name="Home"
            component={HomeScreenDashboard}
            options={{
                headerShown: false,
                animationEnabled: false
            }}
        />
        <Stack.Screen
            name="Orders"
            component={OrdersListScreen}
            options={{ title: 'My Orders' }}
        />
        <Stack.Screen
            name="CreateOrder"
            component={CreateOrderScreen}
            options={{ title: 'New Order' }}
        />
        <Stack.Screen
            name="OrderDetail"
            component={OrderDetailScreen}
            options={{ title: 'Order Details' }}
        />
        <Stack.Screen
            name="Profile"
            component={ProfileScreen}
            options={{ title: 'My Profile' }}
        />
        <Stack.Screen
            name="Products"
            component={ProductsScreen}
            options={{ headerShown: false }}
        />
        <Stack.Screen
            name="Cart"
            component={CartScreen}
            options={{ title: 'Shopping Cart', headerShown: true }}
        />
        <Stack.Screen
            name="Checkout"
            component={CheckoutScreen}
            options={{ title: 'Checkout', headerShown: true }}
        />
    </Stack.Navigator>
);

export const RootNavigator = () => {
    const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
    const isLoading = useSelector((state: RootState) => state.auth.isLoading);

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#0000ff" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
        </NavigationContainer>
    );
};

export default RootNavigator;
