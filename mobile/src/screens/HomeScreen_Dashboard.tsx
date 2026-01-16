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
    ScrollView,
    Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { getVenues } from '../redux/venuesSlice';
import { AppDispatch, RootState } from '../redux/store';
import { supabase } from '../config/supabase';
import { addItemToCart } from '../redux/cartSlice';

interface HomeScreenProps {
    navigation: any;
}

const CATEGORIES = [
    { id: 'all', name: 'All', emoji: '🍸' },
    { id: 'alcohol', name: 'Alcohol', emoji: '🍺' },
    { id: 'juice', name: 'Juice', emoji: '🧃' },
    { id: 'soft', name: 'Soft Drinks', emoji: '🥤' },
    { id: 'shots', name: 'Shots', emoji: '🍹' },
    { id: 'beers', name: 'Beers', emoji: '🍻' },
];

const SLOGAN = "✨ Sip, Dance & Celebrate! ✨";

const HomeScreenDashboard: React.FC<HomeScreenProps> = ({ navigation }) => {
    const dispatch = useDispatch<AppDispatch>();
    const { venues } = useSelector((state: RootState) => state.venues);
    const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [products, setProducts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [displayProducts, setDisplayProducts] = useState<any[]>([]);
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    useEffect(() => {
        dispatch(getVenues());
        fetchProducts();
    }, [dispatch]);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const { data, error } = await supabase
                .from('products')
                .select('*')
                .eq('is_available', true)
                .order('category', { ascending: true });

            if (error) throw error;
            setProducts(data || []);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        let filtered = products;

        // Filter by category
        if (selectedCategory !== 'all') {
            filtered = filtered.filter(
                (p) => p.category.toLowerCase().includes(selectedCategory.toLowerCase())
            );
        }

        // Filter by search
        if (searchQuery.trim()) {
            filtered = filtered.filter(
                (p) =>
                    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    p.description?.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        setDisplayProducts(filtered);
    }, [selectedCategory, searchQuery, products]);

    const handleAddToCart = (product: any) => {
        // Find a venue to use as default
        const defaultVenue = venues[0];
        if (!defaultVenue) {
            Alert.alert('Error', 'No venues available');
            return;
        }

        dispatch(addItemToCart({
            productId: product.id,
            productName: product.name,
            price: product.price,
            category: product.category,
            imageUrl: product.image_url,
            venueId: product.venue_id || defaultVenue.id,
        }));

        Alert.alert('Added to Cart', `${product.name} added!`, [
            {
                text: 'View Cart',
                onPress: () => navigation.navigate('Cart'),
            },
            {
                text: 'Continue',
                onPress: () => {},
            },
        ]);
    };

    const handleSignOut = async () => {
        try {
            await supabase.auth.signOut();
            setShowProfileMenu(false);
            navigation.navigate('Login');
        } catch (error) {
            Alert.alert('Error', 'Failed to sign out');
        }
    };

    const renderProductCard = ({ item }: { item: any }) => (
        <View style={styles.productCard}>
            {item.image_url && (
                <Image source={{ uri: item.image_url }} style={styles.productImage} />
            )}
            <View style={styles.productContent}>
                <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                <Text style={styles.productCategory}>{item.category}</Text>
                {item.alcohol_percentage && (
                    <Text style={styles.alcoholBadge}>🍷 {item.alcohol_percentage}% ABV</Text>
                )}
                <View style={styles.productFooter}>
                    <Text style={styles.productPrice}>${item.price.toFixed(2)}</Text>
                    <TouchableOpacity
                        style={styles.addBtn}
                        onPress={() => handleAddToCart(item)}
                    >
                        <Text style={styles.addBtnText}>+</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {/* Header with Slogan */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>🍸 Drinks & Dance</Text>
                    <Text style={styles.slogan}>{SLOGAN}</Text>
                </View>
                <View style={styles.userBadge}>
                    <Text style={styles.userInitial}>
                        {user?.email?.charAt(0).toUpperCase() || 'U'}
                    </Text>
                </View>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search drinks..."
                    placeholderTextColor="#666"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                <Text style={styles.searchIcon}>🔍</Text>
            </View>

            {/* Category Filter */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.categoriesContainer}
                contentContainerStyle={styles.categoriesContent}
            >
                {CATEGORIES.map((cat) => (
                    <TouchableOpacity
                        key={cat.id}
                        style={[
                            styles.categoryTab,
                            selectedCategory === cat.id && styles.categoryTabActive,
                        ]}
                        onPress={() => setSelectedCategory(cat.id)}
                    >
                        <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                        <Text
                            style={[
                                styles.categoryText,
                                selectedCategory === cat.id && styles.categoryTextActive,
                            ]}
                        >
                            {cat.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Products Grid */}
            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#667eea" />
                </View>
            ) : displayProducts.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyIcon}>🍹</Text>
                    <Text style={styles.emptyText}>No drinks found</Text>
                    <Text style={styles.emptySubtext}>Try a different search or category</Text>
                </View>
            ) : (
                <FlatList
                    data={displayProducts}
                    renderItem={renderProductCard}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    columnWrapperStyle={styles.gridRow}
                    contentContainerStyle={styles.gridContent}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Bottom Navigation - PROMINENT */}
            <View style={styles.bottomNav}>
                {/* Cart */}
                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => navigation.navigate('Cart')}
                    activeOpacity={0.7}
                >
                    <View style={styles.navIconContainer}>
                        <Text style={styles.navIcon}>🛒</Text>
                    </View>
                    <Text style={styles.navLabel}>Cart</Text>
                </TouchableOpacity>

                {/* Orders */}
                <TouchableOpacity
                    style={styles.navItem}
                    onPress={() => navigation.navigate('Orders')}
                    activeOpacity={0.7}
                >
                    <View style={styles.navIconContainer}>
                        <Text style={styles.navIcon}>📦</Text>
                    </View>
                    <Text style={styles.navLabel}>Orders</Text>
                </TouchableOpacity>

                {/* Profile with Menu */}
                <View style={styles.navItem}>
                    <TouchableOpacity
                        style={styles.navIconContainer}
                        onPress={() => setShowProfileMenu(!showProfileMenu)}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.navIcon}>👤</Text>
                    </TouchableOpacity>
                    <Text style={styles.navLabel}>Profile</Text>

                    {/* Profile Dropdown Menu */}
                    {showProfileMenu && (
                        <View style={styles.profileMenu}>
                            <TouchableOpacity
                                style={styles.menuItem}
                                onPress={() => {
                                    navigation.navigate('Profile');
                                    setShowProfileMenu(false);
                                }}
                            >
                                <Text style={styles.menuItemIcon}>👤</Text>
                                <Text style={styles.menuItemText}>My Profile</Text>
                            </TouchableOpacity>

                            {isAuthenticated && (
                                <>
                                    <View style={styles.menuDivider} />
                                    <TouchableOpacity
                                        style={[styles.menuItem, styles.logoutMenuItem]}
                                        onPress={handleSignOut}
                                    >
                                        <Text style={styles.logoutMenuItemIcon}>🚪</Text>
                                        <Text style={styles.logoutMenuItemText}>Logout</Text>
                                    </TouchableOpacity>
                                </>
                            )}
                        </View>
                    )}
                </View>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        backgroundColor: '#fff',
        paddingHorizontal: 16,
        paddingVertical: 14,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: '#007AFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 3,
    },
    title: {
        fontSize: 26,
        fontWeight: '900',
        color: '#333',
        letterSpacing: 0.5,
    },
    slogan: {
        fontSize: 12,
        color: '#007AFF',
        marginTop: 4,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    userBadge: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    userInitial: {
        fontSize: 22,
        fontWeight: '800',
        color: '#fff',
    },
    searchContainer: {
        paddingHorizontal: 16,
        paddingVertical: 14,
        position: 'relative',
    },
    searchInput: {
        backgroundColor: '#fff',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 12,
        paddingRight: 40,
        fontSize: 15,
        borderWidth: 1.5,
        borderColor: '#ddd',
        color: '#333',
    },
    searchIcon: {
        position: 'absolute',
        right: 28,
        top: 26,
        fontSize: 18,
    },
    categoriesContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
    },
    categoriesContent: {
        gap: 10,
    },
    categoryTab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#fff',
        borderRadius: 10,
        borderWidth: 1.5,
        borderColor: '#ddd',
    },
    categoryTabActive: {
        backgroundColor: '#007AFF',
        borderColor: '#007AFF',
    },
    categoryEmoji: {
        fontSize: 18,
        marginRight: 6,
    },
    categoryText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#666',
    },
    categoryTextActive: {
        color: '#fff',
    },
    gridContent: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        paddingBottom: 130,
    },
    gridRow: {
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    productCard: {
        flex: 0.48,
        backgroundColor: '#fff',
        borderRadius: 14,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#e0e0e0',
    },
    productImage: {
        width: '100%',
        height: 120,
        backgroundColor: '#f0f0f0',
    },
    productContent: {
        padding: 12,
    },
    productName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#333',
        marginBottom: 4,
    },
    productCategory: {
        fontSize: 11,
        color: '#007AFF',
        fontWeight: '600',
        marginBottom: 6,
        textTransform: 'uppercase',
    },
    alcoholBadge: {
        fontSize: 11,
        color: '#FF6B6B',
        fontWeight: '600',
        marginBottom: 8,
    },
    productFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    productPrice: {
        fontSize: 16,
        fontWeight: '800',
        color: '#007AFF',
    },
    addBtn: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    addBtnText: {
        fontSize: 18,
        color: '#fff',
        fontWeight: '700',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyIcon: {
        fontSize: 60,
        marginBottom: 16,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
        marginBottom: 6,
    },
    emptySubtext: {
        fontSize: 13,
        color: '#999',
    },
    bottomNav: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderTopWidth: 2,
        borderTopColor: '#007AFF',
        paddingVertical: 10,
        paddingHorizontal: 8,
        justifyContent: 'space-around',
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
    },
    navItem: {
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        flex: 1,
        position: 'relative',
    },
    navIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 12,
        backgroundColor: '#f5f5f5',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 6,
        borderWidth: 2,
        borderColor: '#007AFF',
        elevation: 3,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    navIcon: {
        fontSize: 28,
    },
    navLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#007AFF',
        letterSpacing: 0.3,
    },
    authContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    userText: {
        fontSize: 12,
        color: '#333',
        fontWeight: '600',
    },
    loginBtn: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: '#007AFF',
        borderRadius: 8,
    },
    loginText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '700',
    },
    logoutBtn: {
        paddingVertical: 10,
        paddingHorizontal: 14,
        backgroundColor: '#FF3B30',
        borderRadius: 8,
        elevation: 4,
        shadowColor: '#FF3B30',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.4,
        shadowRadius: 4,
    },
    logoutText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },
    profileMenu: {
        position: 'absolute',
        bottom: 72,
        right: -8,
        backgroundColor: '#fff',
        borderRadius: 14,
        minWidth: 160,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 10,
        borderWidth: 2,
        borderColor: '#007AFF',
        zIndex: 1000,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        gap: 12,
    },
    menuItemIcon: {
        fontSize: 20,
    },
    menuItemText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
    },
    menuDivider: {
        height: 1,
        backgroundColor: '#e0e0e0',
    },
    logoutMenuItem: {
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    logoutMenuItemIcon: {
        fontSize: 20,
    },
    logoutMenuItemText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FF3B30',
    },
});

export default HomeScreenDashboard;
