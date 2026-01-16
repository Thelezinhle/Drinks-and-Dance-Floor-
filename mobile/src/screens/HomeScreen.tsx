import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    FlatList,
    ActivityIndicator,
    TextInput,
    Image,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from '../redux/authSlice';
import { getVenues, searchVenuesAsync } from '../redux/venuesSlice';
import { AppDispatch, RootState } from '../redux/store';
import { Venue } from '../services/venues-service';

const HomeScreen = ({ navigation }: any) => {
    const dispatch = useDispatch<AppDispatch>();
    const { venues, isLoading, error, searchResults } = useSelector((state: RootState) => state.venues);
    const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
    const [searchQuery, setSearchQuery] = useState('');
    const [displayVenues, setDisplayVenues] = useState<Venue[]>([]);

    useEffect(() => {
        // Fetch all venues when screen loads
        dispatch(getVenues());
    }, [dispatch]);

    // Update display venues when venues or search results change
    useEffect(() => {
        if (searchQuery.trim()) {
            setDisplayVenues(searchResults);
        } else {
            setDisplayVenues(venues);
        }
    }, [venues, searchResults, searchQuery]);

    const handleSearch = async (text: string) => {
        setSearchQuery(text);
        if (text.trim().length > 0) {
            dispatch(searchVenuesAsync(text));
        }
    };

    const handleSignOut = async () => {
        await dispatch(signOut());
    };

    const renderVenueCard = ({ item }: { item: Venue }) => (
        <TouchableOpacity
            style={styles.venueCard}
            onPress={() => navigation.navigate('Products', { venueId: item.id, venueName: item.name })}
        >
            {item.cover_image_url && (
                <Image
                    source={{ uri: item.cover_image_url }}
                    style={styles.venueImage}
                />
            )}
            <View style={styles.venueInfo}>
                <Text style={styles.venueName}>{item.name}</Text>
                <Text style={styles.venueType}>{item.venue_type.replace('_', ' ').toUpperCase()}</Text>
                {item.address && (
                    <Text style={styles.venueAddress} numberOfLines={2}>
                        📍 {item.address}
                    </Text>
                )}
                {item.hours_open && (
                    <Text style={styles.venueHours}>
                        🕐 {item.hours_open} - {item.hours_close}
                    </Text>
                )}
            </View>
        </TouchableOpacity>
    );

    if (isLoading && displayVenues.length === 0) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.loadingText}>Loading venues...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View>
                    <Text style={styles.title}>Drinks & Dance</Text>
                    <Text style={styles.subtitle}>Find your next venue</Text>
                </View>
                {isAuthenticated ? (
                    <View style={styles.authContainer}>
                        <Text style={styles.userText}>{user?.email || 'User'}</Text>
                        <TouchableOpacity style={styles.logoutBtn} onPress={handleSignOut}>
                            <Text style={styles.logoutText}>Logout</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <TouchableOpacity style={styles.loginBtn} onPress={() => navigation.navigate('Login')}>
                        <Text style={styles.loginText}>Login</Text>
                    </TouchableOpacity>
                )}
            </View>

            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search venues..."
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
                data={displayVenues}
                renderItem={renderVenueCard}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No venues found</Text>
                    </View>
                }
            />

            <View style={styles.quickLinksContainer}>
                <TouchableOpacity
                    style={styles.quickLink}
                    onPress={() => navigation.navigate('Orders')}
                >
                    <Text style={styles.quickLinkText}>📦 Orders</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.quickLink}
                    onPress={() => navigation.navigate('Profile')}
                >
                    <Text style={styles.quickLinkText}>👤 Profile</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.quickLink, styles.logoutLink]}
                    onPress={handleSignOut}
                >
                    <Text style={styles.logoutLinkText}>🚪 Logout</Text>
                </TouchableOpacity>
            </View>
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
        padding: 20,
        paddingTop: 40,
        borderBottomWidth: 1,
        borderBottomColor: '#333',
    },
    title: {
        fontSize: 32,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
        marginTop: 6,
        fontWeight: '400',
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
        paddingBottom: 120,
    },
    venueCard: {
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
    venueImage: {
        width: '100%',
        height: 160,
        backgroundColor: '#222',
    },
    venueInfo: {
        padding: 16,
    },
    venueName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
        marginBottom: 8,
    },
    venueType: {
        fontSize: 11,
        color: '#667eea',
        fontWeight: '700',
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    venueAddress: {
        fontSize: 13,
        color: '#aaa',
        marginBottom: 6,
        lineHeight: 18,
    },
    venueHours: {
        fontSize: 12,
        color: '#666',
        marginTop: 8,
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
    quickLinksContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        backgroundColor: '#1a1a1a',
        borderTopWidth: 1,
        borderTopColor: '#333',
        paddingVertical: 12,
        paddingHorizontal: 8,
        justifyContent: 'space-around',
    },
    quickLink: {
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 10,
        backgroundColor: '#222',
        alignItems: 'center',
        flex: 1,
        marginHorizontal: 4,
    },
    quickLinkText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#667eea',
    },
    logoutLink: {
        backgroundColor: '#3d1f1f',
    },
    logoutLinkText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#ff6b6b',
    },
    authContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    userText: {
        fontSize: 12,
        color: '#ccc',
        fontWeight: '600',
    },
    loginBtn: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        backgroundColor: '#667eea',
        borderRadius: 8,
        elevation: 3,
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    loginText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '700',
    },
    logoutBtn: {
        paddingVertical: 10,
        paddingHorizontal: 12,
        backgroundColor: '#ff6b6b',
        borderRadius: 8,
    },
    logoutText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '700',
    },
});

export default HomeScreen;
