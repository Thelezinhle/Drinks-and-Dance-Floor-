import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    ActivityIndicator,
    SafeAreaView,
    TextInput,
    TouchableOpacity,
    Image,
    Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getProductsByVenue, searchProducts } from '../redux/productsSlice';
import { addItemToCart } from '../redux/cartSlice';
import { AppDispatch, RootState } from '../redux/store';

interface ProductsScreenProps {
    route: any;
    navigation: any;
}

const ProductsScreen: React.FC<ProductsScreenProps> = ({ route, navigation }) => {
    const { venueId, venueName } = route.params || {};
    const dispatch = useDispatch<AppDispatch>();
    const { products, isLoading, error, searchResults } = useSelector(
        (state: RootState) => state.products
    );
    const [searchQuery, setSearchQuery] = useState('');
    const [displayProducts, setDisplayProducts] = useState<any[]>([]);

    useEffect(() => {
        if (venueId) {
            dispatch(getProductsByVenue(venueId));
        }
    }, [dispatch, venueId]);

    useEffect(() => {
        if (searchQuery.trim()) {
            setDisplayProducts(searchResults);
        } else {
            setDisplayProducts(products);
        }
    }, [products, searchResults, searchQuery]);

    const handleSearch = async (text: string) => {
        setSearchQuery(text);
        if (text.trim().length > 0 && venueId) {
            dispatch(searchProducts({ venueId, searchTerm: text }));
        }
    };

    const handleAddToCart = (product: any) => {
        try {
            console.log('Adding to cart:', { productId: product.id, venueId });
            
            if (!venueId) {
                Alert.alert('Error', 'Venue ID is missing. Please go back and try again.');
                return;
            }

            dispatch(addItemToCart({
                productId: product.id,
                productName: product.name,
                price: product.price,
                category: product.category,
                imageUrl: product.image_url,
                venueId,
            }));
            
            console.log('Item added to cart successfully');
            
            // Navigate to cart immediately
            setTimeout(() => {
                navigation.navigate('Cart');
            }, 300);
        } catch (error) {
            console.error('Error adding to cart:', error);
            Alert.alert('Error', 'Failed to add item to cart. Please try again.');
        }
    };

    const renderProductCard = ({ item }: { item: any }) => (
        <TouchableOpacity style={styles.productCard}>
            {item.image_url && (
                <Image source={{ uri: item.image_url }} style={styles.productImage} />
            )}
            <View style={styles.productContent}>
                <View style={styles.productHeader}>
                    <Text style={styles.productName}>{item.name}</Text>
                    <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
                </View>
                {item.description && (
                    <Text style={styles.productDescription} numberOfLines={2}>
                        {item.description}
                    </Text>
                )}
                <View style={styles.productMeta}>
                    <Text style={styles.category}>{item.category}</Text>
                    {item.alcohol_percentage && (
                        <Text style={styles.alcoholContent}>
                            🍷 {item.alcohol_percentage}% ABV
                        </Text>
                    )}
                </View>
                <TouchableOpacity 
                    style={styles.addButton}
                    onPress={() => handleAddToCart(item)}
                >
                    <Text style={styles.addButtonText}>Add to Order</Text>
                </TouchableOpacity>
            </View>
        </TouchableOpacity>
    );

    if (isLoading && displayProducts.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.loadingText}>Loading products...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backButton}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.title}>{venueName || 'Menu'}</Text>
                <View style={{ width: 50 }} />
            </View>

            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search drinks..."
                    value={searchQuery}
                    onChangeText={handleSearch}
                    placeholderTextColor="#999"
                />
            </View>

            {error && (
                <View style={styles.errorBox}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}

            <FlatList
                data={displayProducts}
                renderItem={renderProductCard}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No products found</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0f0f0f',
    },
    header: {
        backgroundColor: '#1a1a1a',
        paddingHorizontal: 16,
        paddingVertical: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    backButton: {
        color: '#667eea',
        fontSize: 16,
        fontWeight: '700',
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: '#fff',
        flex: 1,
        textAlign: 'center',
        letterSpacing: 0.5,
    },
    searchContainer: {
        padding: 16,
        backgroundColor: '#0f0f0f',
    },
    searchInput: {
        backgroundColor: '#1a1a1a',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 14,
        borderWidth: 1.5,
        borderColor: '#333',
        color: '#fff',
    },
    listContent: {
        padding: 16,
        paddingBottom: 20,
    },
    productCard: {
        backgroundColor: '#1a1a1a',
        borderRadius: 16,
        marginBottom: 16,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        borderWidth: 1,
        borderColor: '#333',
    },
    productImage: {
        width: '100%',
        height: 160,
        backgroundColor: '#222',
    },
    productContent: {
        padding: 16,
    },
    productHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 10,
    },
    productName: {
        fontSize: 17,
        fontWeight: '700',
        color: '#fff',
        flex: 1,
    },
    productPrice: {
        fontSize: 18,
        fontWeight: '800',
        color: '#667eea',
        marginLeft: 12,
    },
    productDescription: {
        fontSize: 13,
        color: '#aaa',
        marginBottom: 12,
        lineHeight: 18,
    },
    productMeta: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 14,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    category: {
        fontSize: 11,
        color: '#666',
        fontStyle: 'italic',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    alcoholContent: {
        fontSize: 12,
        color: '#ff6b6b',
        fontWeight: '700',
    },
    addButton: {
        backgroundColor: '#667eea',
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderRadius: 10,
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    errorBox: {
        backgroundColor: '#3d1f1f',
        padding: 14,
        margin: 16,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#ff6b6b',
    },
    errorText: {
        color: '#ff9999',
        fontSize: 14,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#0f0f0f',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 14,
        color: '#888',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        color: '#555',
    },
});

export default ProductsScreen;
