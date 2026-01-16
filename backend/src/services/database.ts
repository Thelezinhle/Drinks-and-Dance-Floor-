import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables immediately
dotenv.config();

// Initialize Supabase config values
const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';

// Informational warnings if configuration is missing
if (!supabaseUrl || !supabaseAnonKey) {
    console.error('⚠️ Missing Supabase configuration!');
    console.error('Required environment variables:');
    console.error('  - SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
    console.error('  - SUPABASE_ANON_KEY:', supabaseAnonKey ? '✅ Set' : '❌ Missing');
    console.error('\nPlease check your .env file in the backend directory.');
    console.error('\nServer will run but database operations will fail if keys are missing.');
}

// Create clients (may be null if env vars are missing)
let _supabaseClient: SupabaseClient | null = null;
let _supabaseAdminClient: SupabaseClient | null = null;

if (supabaseUrl && supabaseAnonKey) {
    _supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
}

if (supabaseUrl && supabaseServiceKey) {
    _supabaseAdminClient = createClient(supabaseUrl, supabaseServiceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
    });
}

/**
 * Get the public Supabase client.
 * Throws if not initialized.
 */
export function getSupabase(): SupabaseClient {
    if (!_supabaseClient) {
        throw new Error(
            'Supabase client not initialized. Ensure SUPABASE_URL and SUPABASE_ANON_KEY are set.'
        );
    }
    return _supabaseClient;
}

/**
 * Get the admin Supabase client (service role).
 * Throws if not initialized.
 */
export function getSupabaseAdmin(): SupabaseClient {
    if (!_supabaseAdminClient) {
        throw new Error(
            'Supabase admin client not initialized. Ensure SUPABASE_SERVICE_KEY is set.'
        );
    }
    return _supabaseAdminClient;
}

/**
 * Convenience: export default the public client if present, otherwise undefined.
 * Prefer using getSupabase() in code to avoid nullable types.
 */
export const supabase = _supabaseClient;
export const supabaseAdmin = _supabaseAdminClient;

/**
 * Database utilities
 *
 * Use getSupabase()/getSupabaseAdmin() to ensure client presence at runtime.
 */
export const db = {
    /**
     * Execute a query on a specific table for common operations.
     * NOTE: This uses the public client by default. For admin operations, call getSupabaseAdmin() directly.
     */
    async query(table: string, operation: 'select' | 'insert' | 'update' | 'delete', data?: any) {
        const client = getSupabase(); // will throw if not configured
        try {
            const tableRef = client.from(table);

            switch (operation) {
                case 'select': {
                    const res = await tableRef.select('*');
                    if (res.error) throw res.error;
                    return res.data;
                }
                case 'insert': {
                    const res = await tableRef.insert(data).select();
                    if (res.error) throw res.error;
                    return res.data;
                }
                case 'update': {
                    const res = await tableRef.update(data).select();
                    if (res.error) throw res.error;
                    return res.data;
                }
                case 'delete': {
                    const res = await tableRef.delete();
                    if (res.error) throw res.error;
                    return res.data;
                }
                default:
                    throw new Error(`Unknown operation: ${operation}`);
            }
        } catch (error) {
            console.error(`Database error on ${table}.${operation}:`, error);
            throw error;
        }
    },

    /**
     * Get a specific user by ID
     */
    async getUser(userId: string) {
        const client = getSupabase();
        const { data, error } = await client
            .from('users')
            .select('*')
            .eq('id', userId)
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Create a new user
     */
    async createUser(userData: any) {
        const client = getSupabase();
        const { data, error } = await client
            .from('users')
            .insert([userData])
            .select();

        if (error) throw error;
        // data is an array for insert ... select()
        return Array.isArray(data) ? data[0] : data;
    },

    /**
     * Update user information
     */
    async updateUser(userId: string, updates: any) {
        const client = getSupabase();
        const { data, error } = await client
            .from('users')
            .update(updates)
            .eq('id', userId)
            .select();

        if (error) throw error;
        return Array.isArray(data) ? data[0] : data;
    },

    /**
     * Get active orders for a location
     */
    async getActiveOrders(venueId: string) {
        const client = getSupabase();
        const { data, error } = await client
            .from('orders')
            .select('*')
            .eq('venue_id', venueId)
            .in('status', ['pending', 'accepted', 'in_progress'])
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    /**
     * Create a new order
     */
    async createOrder(orderData: any) {
        // Creating orders should be done with admin client (service role) if you want to bypass RLS from server.
        // If you intend to respect RLS and run as the user, use getSupabase() instead.
        const client = _supabaseAdminClient ? getSupabaseAdmin() : getSupabase();
        const { data, error } = await client
            .from('orders')
            .insert([orderData])
            .select();

        if (error) throw error;
        return Array.isArray(data) ? data[0] : data;
    },

    /**
     * Update order status
     */
    async updateOrderStatus(orderId: string, status: string) {
        const client = _supabaseAdminClient ? getSupabaseAdmin() : getSupabase();
        const { data, error } = await client
            .from('orders')
            .update({ status, updated_at: new Date().toISOString() })
            .eq('id', orderId)
            .select();

        if (error) throw error;
        return Array.isArray(data) ? data[0] : data;
    },

    /**
     * Get available deliverers in a venue
     */
    async getAvailableDeliverers(venueId: string) {
        const client = getSupabase();
        const { data, error } = await client
            .from('deliverers')
            .select('*')
            .eq('venue_id', venueId)
            .eq('available', true)
            .order('current_location', { ascending: true });

        if (error) throw error;
        return data;
    },

    /**
     * Update deliverer location
     */
    async updateDelivererLocation(delivererId: string, latitude: number, longitude: number) {
        const client = getSupabase();
        const { data, error } = await client
            .from('deliverers')
            .update({
                // Store as text POINT(...) or use PostGIS geometry type with proper handling elsewhere
                current_location: `POINT(${longitude} ${latitude})`,
                last_updated: new Date().toISOString(),
            })
            .eq('id', delivererId)
            .select();

        if (error) throw error;
        return Array.isArray(data) ? data[0] : data;
    },

    /**
     * Get venue by ID
     */
    async getVenue(venueId: string) {
        const client = getSupabase();
        const { data, error } = await client
            .from('venues')
            .select('*')
            .eq('id', venueId)
            .single();

        if (error) throw error;
        return data;
    },

    /**
     * Get all venues
     */
    async getAllVenues() {
        const client = getSupabase();
        const { data, error } = await client
            .from('venues')
            .select('*')
            .order('name');

        if (error) throw error;
        return data;
    },
};

export default supabase;
