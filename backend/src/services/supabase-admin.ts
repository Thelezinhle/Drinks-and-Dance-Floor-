import { createClient, SupabaseClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

let _supabaseAdmin: SupabaseClient | null = null;

/**
 * Initialize the Supabase Admin client (Service Role).
 * Safe to call multiple times; subsequent calls are no-ops.
 */
export function initSupabaseAdmin(): void {
    if (_supabaseAdmin) return;

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
        console.warn(
            '⚠️ Supabase Service Role Key not configured. Server-side DB writes will fail.',
        );
        return;
    }

    _supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
        },
    });

    console.log('✅ Supabase Admin client initialized (Service Role Key enabled)');
}

/**
 * Get the initialized Supabase Admin client; throws if not initialized.
 */
export function getSupabaseAdmin(): SupabaseClient {
    if (!_supabaseAdmin) {
        throw new Error('Supabase Admin not initialized. Call initSupabaseAdmin() first.');
    }
    return _supabaseAdmin;
}

/**
 * Create or update a user via Supabase (Server-side, bypasses RLS)
 */
export async function createOrUpdateUser(userId: string, userData: any) {
    const client = getSupabaseAdmin();

    const { data, error } = await client
        .from('users')
        .upsert(
            [
                {
                    id: userId,
                    ...userData,
                    updated_at: new Date().toISOString(),
                },
            ],
            { onConflict: 'id' }
        )
        .select();

    if (error) throw error;
    // return the first row when available
    return Array.isArray(data) ? data[0] : data;
}

/**
 * Get user profile
 */
export async function getUserProfile(userId: string) {
    const client = getSupabaseAdmin();

    const { data, error } = await client
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) throw error;
    return data;
}

/**
 * Create order (Server-side, bypasses RLS)
 */
export async function createOrder(orderData: any) {
    const client = getSupabaseAdmin();

    const payload = {
        ...orderData,
        created_at: new Date().toISOString(),
        status: 'pending',
    };

    const { data, error } = await client
        .from('orders')
        .insert([payload])
        .select();

    if (error) throw error;
    return Array.isArray(data) ? data[0] : data;
}

/**
 * Get orders for a user
 */
export async function getUserOrders(userId: string) {
    const client = getSupabaseAdmin();

    const { data, error } = await client
        .from('orders')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
}

/**
 * Update order status
 */
export async function updateOrderStatus(orderId: string, status: string) {
    const client = getSupabaseAdmin();

    const { data, error } = await client
        .from('orders')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', orderId)
        .select();

    if (error) throw error;
    return Array.isArray(data) ? data[0] : data;
}

// Default export kept for compatibility; callers should prefer getSupabaseAdmin()
export default getSupabaseAdmin;
