import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';

interface Order {
    id: string;
    venue_id: string;
    user_id: string;
    items: any[];
    status: string;
    created_at: string;
    updated_at: string;
    notes?: string;
}

const OrdersListScreen = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            // TODO: Implement API call to fetch orders
            // For now, show placeholder
            console.log('Fetch orders - API integration coming soon');
        } catch (error: any) {
            console.error('Failed to fetch orders:', error);
            Alert.alert('Error', 'Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        fetchOrders();
    };

    const handleOrderStatusChange = async (orderId: string, newStatus: string) => {
        try {
            // TODO: Implement API call to update order status
            console.log('Update order status - API integration coming soon');
            Alert.alert('Success', `Order status updated to ${newStatus}`);
        } catch (error: any) {
            Alert.alert('Error', 'Failed to update order');
        }
    };

    const renderOrderItem = ({ item }: { item: Order }) => (
        <View style={styles.orderCard}>
            <View style={styles.orderHeader}>
                <Text style={styles.orderId}>Order #{item.id.substring(0, 8)}</Text>
                <Text style={[styles.status, getStatusStyle(item.status)]}>
                    {item.status.toUpperCase()}
                </Text>
            </View>

            <Text style={styles.detail}>Venue: {item.venue_id}</Text>
            <Text style={styles.detail}>Items: {item.items?.length || 0}</Text>
            <Text style={styles.detail}>
                Created: {new Date(item.created_at).toLocaleString()}
            </Text>

            {item.notes && <Text style={styles.notes}>Notes: {item.notes}</Text>}

            <View style={styles.actions}>
                {item.status === 'pending' && (
                    <>
                        <TouchableOpacity
                            style={[styles.button, styles.buttonAccept]}
                            onPress={() => handleOrderStatusChange(item.id, 'accepted')}
                        >
                            <Text style={styles.buttonText}>Accept</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, styles.buttonCancel]}
                            onPress={() => handleOrderStatusChange(item.id, 'cancelled')}
                        >
                            <Text style={styles.buttonText}>Cancel</Text>
                        </TouchableOpacity>
                    </>
                )}

                {item.status === 'accepted' && (
                    <TouchableOpacity
                        style={[styles.button, styles.buttonComplete]}
                        onPress={() => handleOrderStatusChange(item.id, 'completed')}
                    >
                        <Text style={styles.buttonText}>Complete</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color="#FF69B4" />
                <Text style={styles.loadingText}>Loading orders...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Your Orders</Text>
                <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
                    <Text style={styles.refreshButtonText}>↻</Text>
                </TouchableOpacity>
            </View>

            {/* Real-time updates banner removed - will re-add when socket.io integrated */}

            {orders.length === 0 ? (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>No orders yet</Text>
                    <Text style={styles.emptySubtext}>Create your first order to get started</Text>
                </View>
            ) : (
                <FlatList
                    data={orders}
                    renderItem={renderOrderItem}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.listContent}
                    refreshing={loading}
                    onRefresh={handleRefresh}
                />
            )}
        </View>
    );
};

const getStatusStyle = (status: string) => {
    switch (status) {
        case 'pending':
            return styles.statusPending;
        case 'accepted':
            return styles.statusAccepted;
        case 'completed':
            return styles.statusCompleted;
        case 'cancelled':
            return styles.statusCancelled;
        default:
            return {};
    }
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1A1A',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderBottomColor: '#333',
        borderBottomWidth: 1,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#FFF',
    },
    refreshButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#FF69B4',
        justifyContent: 'center',
        alignItems: 'center',
    },
    refreshButtonText: {
        fontSize: 20,
        color: '#FFF',
        fontWeight: 'bold',
    },
    warningBanner: {
        backgroundColor: '#FF6B6B',
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    warningText: {
        color: '#FFF',
        fontSize: 14,
        fontWeight: '500',
    },
    listContent: {
        paddingHorizontal: 16,
        paddingVertical: 8,
    },
    orderCard: {
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        borderLeftColor: '#FF69B4',
        borderLeftWidth: 4,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    orderId: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFF',
    },
    status: {
        fontSize: 12,
        fontWeight: 'bold',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 4,
    },
    statusPending: {
        backgroundColor: '#FFA500',
        color: '#FFF',
    },
    statusAccepted: {
        backgroundColor: '#4CAF50',
        color: '#FFF',
    },
    statusCompleted: {
        backgroundColor: '#2196F3',
        color: '#FFF',
    },
    statusCancelled: {
        backgroundColor: '#F44336',
        color: '#FFF',
    },
    detail: {
        fontSize: 14,
        color: '#BBB',
        marginBottom: 4,
    },
    notes: {
        fontSize: 13,
        color: '#FFF',
        fontStyle: 'italic',
        marginTop: 8,
        paddingTop: 8,
        borderTopColor: '#444',
        borderTopWidth: 1,
    },
    actions: {
        flexDirection: 'row',
        marginTop: 12,
        gap: 8,
    },
    button: {
        flex: 1,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 6,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonAccept: {
        backgroundColor: '#4CAF50',
    },
    buttonComplete: {
        backgroundColor: '#2196F3',
    },
    buttonCancel: {
        backgroundColor: '#F44336',
    },
    buttonText: {
        color: '#FFF',
        fontWeight: '600',
        fontSize: 12,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#FFF',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#BBB',
    },
    loadingText: {
        color: '#FFF',
        marginTop: 12,
        fontSize: 14,
    },
});

export default OrdersListScreen;
