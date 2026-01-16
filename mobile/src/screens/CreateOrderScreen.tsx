import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView } from 'react-native';

interface CreateOrderForm {
    venueId: string;
    itemCount: string;
    notes: string;
}

const CreateOrderScreen = ({ onOrderCreated }: { onOrderCreated?: () => void }) => {
    const [form, setForm] = useState<CreateOrderForm>({
        venueId: '',
        itemCount: '1',
        notes: '',
    });
    const [loading, setLoading] = useState(false);

    const handleCreateOrder = async () => {
        if (!form.venueId.trim()) {
            Alert.alert('Validation Error', 'Please enter a venue ID');
            return;
        }

        const itemCount = parseInt(form.itemCount) || 1;
        if (itemCount < 1) {
            Alert.alert('Validation Error', 'Item count must be at least 1');
            return;
        }

        try {
            setLoading(true);

            // Create sample items
            const items = Array.from({ length: itemCount }, (_, i) => ({
                id: `item-${i + 1}`,
                name: `Item ${i + 1}`,
                price: 10 + i * 5,
                quantity: 1,
            }));

            // TODO: Implement API call to create order
            console.log('Creating order:', { venue: form.venueId, items, notes: form.notes });

            Alert.alert('Success', 'Order creation - API integration coming soon');

            // Reset form
            setForm({
                venueId: '',
                itemCount: '1',
                notes: '',
            });

            // Notify parent
            onOrderCreated?.();
        } catch (error: any) {
            console.error('Failed to create order:', error);
            Alert.alert('Error', 'Failed to create order');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
            <View style={styles.card}>
                <Text style={styles.title}>Create New Order</Text>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Venue ID</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Enter venue ID"
                        placeholderTextColor="#666"
                        value={form.venueId}
                        onChangeText={(text) =>
                            setForm({ ...form, venueId: text })
                        }
                        editable={!loading}
                    />
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Number of Items</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Number of items"
                        placeholderTextColor="#666"
                        value={form.itemCount}
                        onChangeText={(text) =>
                            setForm({ ...form, itemCount: text })
                        }
                        keyboardType="number-pad"
                        editable={!loading}
                    />
                    <Text style={styles.hint}>Enter a number between 1 and 10</Text>
                </View>

                <View style={styles.formGroup}>
                    <Text style={styles.label}>Special Notes (Optional)</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Add any special requests..."
                        placeholderTextColor="#666"
                        value={form.notes}
                        onChangeText={(text) =>
                            setForm({ ...form, notes: text })
                        }
                        multiline
                        numberOfLines={4}
                        editable={!loading}
                    />
                </View>

                <TouchableOpacity
                    style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                    onPress={handleCreateOrder}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#FFF" />
                    ) : (
                        <Text style={styles.submitButtonText}>Create Order</Text>
                    )}
                </TouchableOpacity>

                <View style={styles.infoBox}>
                    <Text style={styles.infoTitle}>📝 How it works:</Text>
                    <Text style={styles.infoText}>
                        • Enter the venue ID where you want to order{'\n'}
                        • Specify how many items you want{'\n'}
                        • Add any special notes or requests{'\n'}
                        • Tap "Create Order" to place the order
                    </Text>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1A1A',
    },
    contentContainer: {
        paddingHorizontal: 16,
        paddingVertical: 20,
    },
    card: {
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        padding: 20,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#FFF',
        marginBottom: 20,
    },
    formGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FFF',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#1A1A1A',
        borderColor: '#FF69B4',
        borderWidth: 1,
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        color: '#FFF',
        fontSize: 14,
    },
    textArea: {
        textAlignVertical: 'top',
        paddingTop: 12,
    },
    hint: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
    submitButton: {
        backgroundColor: '#FF69B4',
        paddingVertical: 14,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
    },
    submitButtonDisabled: {
        opacity: 0.6,
    },
    submitButtonText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
    },
    infoBox: {
        backgroundColor: '#1A1A1A',
        borderLeftColor: '#FF69B4',
        borderLeftWidth: 4,
        paddingHorizontal: 12,
        paddingVertical: 12,
        borderRadius: 6,
        marginTop: 20,
    },
    infoTitle: {
        color: '#FF69B4',
        fontWeight: '600',
        marginBottom: 8,
    },
    infoText: {
        color: '#BBB',
        fontSize: 13,
        lineHeight: 20,
    },
});

export default CreateOrderScreen;
