import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from '../redux/authSlice';
import { AppDispatch, RootState } from '../redux/store';

const ProfileScreen = () => {
    const dispatch = useDispatch<AppDispatch>();
    const { user } = useSelector((state: RootState) => state.auth);

    const handleLogout = () => {
        dispatch(signOut());
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>My Profile</Text>

            <View style={styles.profileCard}>
                <Text style={styles.label}>Email</Text>
                <Text style={styles.value}>{user?.email || 'N/A'}</Text>

                <Text style={styles.label}>User ID</Text>
                <Text style={styles.value}>{user?.id?.substring(0, 8) || 'N/A'}...</Text>

                <Text style={styles.label}>Account Status</Text>
                <Text style={[styles.value, { color: '#4CAF50' }]}>Active</Text>
            </View>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <Text style={styles.logoutText}>Logout</Text>
            </TouchableOpacity>

            <Text style={styles.version}>App Version 0.1.0</Text>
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
        marginBottom: 24,
    },
    profileCard: {
        backgroundColor: '#2a2a2a',
        borderRadius: 12,
        padding: 16,
        marginBottom: 24,
    },
    label: {
        fontSize: 12,
        color: '#888',
        marginTop: 12,
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    value: {
        fontSize: 16,
        color: '#FFF',
        fontWeight: '500',
    },
    logoutButton: {
        backgroundColor: '#FF6B6B',
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 24,
    },
    logoutText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: '600',
    },
    version: {
        textAlign: 'center',
        color: '#666',
        fontSize: 12,
    },
});

export default ProfileScreen;
