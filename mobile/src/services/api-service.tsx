import axios, { AxiosInstance } from 'axios';
import { supabase } from '../config/supabase';

let apiInstance: AxiosInstance | null = null;

export const initializeApiClient = async () => {
    const baseURL = process.env.BACKEND_URL || 'http://localhost:3000';

    const instance = axios.create({
        baseURL,
        timeout: 10000,
        headers: {
            'Content-Type': 'application/json',
        },
    });

    // Add interceptor to include Supabase JWT in every request
    instance.interceptors.request.use(
        async (config) => {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.access_token) {
                config.headers.Authorization = `Bearer ${session.access_token}`;
            }
            return config;
        },
        (error) => Promise.reject(error),
    );

    // Handle errors
    instance.interceptors.response.use(
        (response) => response,
        (error) => {
            if (error.response?.status === 401) {
                console.error('Unauthorized - token may have expired');
            }
            return Promise.reject(error);
        },
    );

    apiInstance = instance;
    return instance;
};

export const getApiClient = (): AxiosInstance => {
    if (!apiInstance) {
        throw new Error('API client not initialized. Call initializeApiClient first.');
    }
    return apiInstance;
};

export const useApi = () => {

    const api = {
        // Auth
        async register(displayName: string, email: string, photoURL?: string) {
            const client = getApiClient();
            return client.post('/api/auth/register', { displayName, email, photoURL });
        },

        async getMe() {
            const client = getApiClient();
            return client.get('/api/auth/me');
        },

        // Orders
        async createOrder(venueId: string, items: any[], notes?: string) {
            const client = getApiClient();
            return client.post('/api/orders', {
                venue_id: venueId,
                items,
                notes,
            });
        },

        async getOrders() {
            const client = getApiClient();
            return client.get('/api/orders');
        },

        async getOrder(orderId: string) {
            const client = getApiClient();
            return client.get(`/api/orders/${orderId}`);
        },

        async updateOrderStatus(orderId: string, status: string) {
            const client = getApiClient();
            return client.patch(`/api/orders/${orderId}/status`, { status });
        },

        // Venues
        async getVenues() {
            const client = getApiClient();
            return client.get('/api/venues');
        },

        // Users
        async getUser(userId: string) {
            const client = getApiClient();
            return client.get(`/api/users/${userId}`);
        },
    };

    return api;
};
