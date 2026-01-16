import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const OrderDetailScreen = ({ route }: any) => {
    const { orderId } = route?.params || {};

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Order Details</Text>
            <Text style={styles.text}>Order ID: {orderId || 'N/A'}</Text>
            <Text style={styles.text}>This feature is coming soon!</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#1a1a1a',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFF',
        marginBottom: 16,
    },
    text: {
        fontSize: 14,
        color: '#BBB',
        marginBottom: 8,
    },
});

export default OrderDetailScreen;
