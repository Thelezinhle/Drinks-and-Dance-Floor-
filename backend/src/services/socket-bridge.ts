import { Server as SocketIOServer, Socket } from 'socket.io';
import { createClient, RealtimeChannel } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

type OrderPayload = { eventType: string; new?: any; old?: any };
type LocationPayload = { new?: any; old?: any };

// We'll keep a map of active Supabase Realtime subscriptions per socket id for cleanup.
const supabaseSubscriptions = new Map<string, { order?: RealtimeChannel; location?: RealtimeChannel }>();

let supabaseRealtime: ReturnType<typeof createClient> | null = null;

/**
 * Initialize Socket.io Bridge for Supabase Realtime Events
 * - Listens to Supabase realtime broadcasts
 * - Forwards events to connected Socket.io clients
 */
export function initSocketBridge(io: SocketIOServer) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
        console.warn('⚠️ Supabase realtime not configured. Socket.io bridge disabled.');
        return;
    }

    // Create a Supabase client for realtime subscriptions (Anon key is fine for subscriptions)
    supabaseRealtime = createClient(supabaseUrl, supabaseAnonKey);

    // Connection handler
    io.on('connection', (socket: Socket) => {
        console.log(`📱 Client connected: ${socket.id}`);

        // Use socket rooms to group sockets by user id
        socket.on('authenticate', (uid: string) => {
            if (!uid || typeof uid !== 'string') {
                socket.emit('authenticated', { success: false, reason: 'invalid_uid' });
                return;
            }
            socket.join(`user:${uid}`);
            socket.data.uid = uid;
            console.log(`✅ Authenticated socket ${socket.id} as UID ${uid}`);
            socket.emit('authenticated', { success: true });
        });

        // Subscribe to orders for a user (one subscription per socket)
        socket.on('subscribe:orders', async (uid: string) => {
            if (!supabaseRealtime) {
                socket.emit('error', { message: 'realtime_not_initialized' });
                return;
            }
            if (!uid || typeof uid !== 'string') {
                socket.emit('subscribe:error', { channel: 'orders', reason: 'invalid_uid' });
                return;
            }

            const existing = supabaseSubscriptions.get(socket.id)?.order;
            if (existing) {
                socket.emit('subscribe:orders', { success: true, alreadySubscribed: true });
                return;
            }

            try {
                const channelName = `orders:user:${uid}`;
                const channel = supabaseRealtime
                    .channel(channelName, { config: { broadcast: { self: false } } })
                    .on(
                        'postgres_changes',
                        {
                            event: '*',
                            schema: 'public',
                            table: 'orders',
                            filter: `user_id=eq.${uid}`,
                        },
                        (payload: OrderPayload) => {
                            const data = payload.new ?? payload.old ?? null;
                            socket.emit('order:update', {
                                event: payload.eventType,
                                data,
                                timestamp: new Date().toISOString(),
                            });
                            console.log(`📨 Order update forwarded to ${socket.id} (uid=${uid}) event=${payload.eventType}`);
                        }
                    )
                    .subscribe((status) => {
                        if (status === 'SUBSCRIBED') {
                            socket.emit('subscribe:orders', { success: true });
                        } else if (status === 'TIMED_OUT' || status === 'CHANNEL_ERROR') {
                            socket.emit('subscribe:orders', { success: false, status });
                        }
                    });

                const entry = supabaseSubscriptions.get(socket.id) ?? {};
                entry.order = channel;
                supabaseSubscriptions.set(socket.id, entry);
            } catch (err) {
                console.error('subscribe:orders error', err);
                socket.emit('subscribe:orders', { success: false, error: String(err) });
            }
        });

        // Subscribe to location updates
        socket.on('subscribe:location', async (uid: string) => {
            if (!supabaseRealtime) {
                socket.emit('error', { message: 'realtime_not_initialized' });
                return;
            }
            if (!uid || typeof uid !== 'string') {
                socket.emit('subscribe:error', { channel: 'location', reason: 'invalid_uid' });
                return;
            }

            const existing = supabaseSubscriptions.get(socket.id)?.location;
            if (existing) {
                socket.emit('subscribe:location', { success: true, alreadySubscribed: true });
                return;
            }

            try {
                const channelName = `deliverer:${uid}`;
                const channel = supabaseRealtime
                    .channel(channelName, { config: { broadcast: { self: false } } })
                    .on(
                        'postgres_changes',
                        {
                            event: '*',
                            schema: 'public',
                            table: 'location_history',
                            filter: `deliverer_id=eq.${uid}`,
                        },
                        (payload: LocationPayload) => {
                            const data = payload.new ?? payload.old ?? null;
                            socket.emit('location:update', { data, timestamp: new Date().toISOString() });
                        }
                    )
                    .subscribe((status) => {
                        if (status === 'SUBSCRIBED') {
                            socket.emit('subscribe:location', { success: true });
                        } else if (status === 'TIMED_OUT' || status === 'CHANNEL_ERROR') {
                            socket.emit('subscribe:location', { success: false, status });
                        }
                    });

                const entry = supabaseSubscriptions.get(socket.id) ?? {};
                entry.location = channel;
                supabaseSubscriptions.set(socket.id, entry);
            } catch (err) {
                console.error('subscribe:location error', err);
                socket.emit('subscribe:location', { success: false, error: String(err) });
            }
        });

        // Allow client to unsubscribe from a named channel
        socket.on('unsubscribe', (channelType: 'orders' | 'location') => {
            const entry = supabaseSubscriptions.get(socket.id);
            if (!entry) return;
            const sub = channelType === 'orders' ? entry.order : entry.location;
            if (sub) {
                try {
                    sub.unsubscribe();
                } catch (err) {
                    console.warn('Error unsubscribing', err);
                }
                if (channelType === 'orders') entry.order = undefined;
                else entry.location = undefined;
                supabaseSubscriptions.set(socket.id, entry);
                socket.emit('unsubscribed', { channel: channelType, success: true });
            }
        });

        // Broadcast event to all clients (server-side)
        socket.on('broadcast', (event: string, data: any) => {
            console.log(`📢 Broadcasting event: ${event}`);
            io.emit(event, { data, from: socket.id, timestamp: new Date().toISOString() });
        });

        // Disconnect / cleanup
        socket.on('disconnect', (reason) => {
            // Unsubscribe any Supabase channels
            const entry = supabaseSubscriptions.get(socket.id);
            if (entry) {
                try {
                    entry.order?.unsubscribe();
                    entry.location?.unsubscribe();
                } catch (err) {
                    console.warn('Error during subscription cleanup', err);
                }
                supabaseSubscriptions.delete(socket.id);
            }

            // Leave all rooms; Socket.IO will handle most of this automatically
            const uid = socket.data?.uid;
            if (uid) {
                socket.leave(`user:${uid}`);
            }
            console.log(`❌ Client disconnected: ${socket.id} (${reason || 'unknown'})`);
        });

        socket.on('error', (err) => {
            console.error(`⚠️ Socket error for ${socket.id}:`, err);
        });
    });

    console.log('✅ Socket.io bridge initialized');
}

/**
 * Emit event to a specific user's sockets (uses rooms)
 */
export function emitToUser(io: SocketIOServer, uid: string, event: string, data: any) {
    io.to(`user:${uid}`).emit(event, { data, timestamp: new Date().toISOString() });
}

/**
 * Broadcast event to all connected clients
 */
export function broadcastToAll(io: SocketIOServer, event: string, data: any) {
    io.emit(event, { data, timestamp: new Date().toISOString() });
}

/**
 * Get active socket count (approximate)
 */
export function getActiveConnections(io: SocketIOServer): number {
    // socketCount using adapter sids size if available
    // Fallback: sum rooms where the room equals socket id (Socket.IO internals)
    try {
        // In Socket.IO v4, io.sockets.sockets is a Map of sockets
        // @ts-ignore
        return io.sockets?.sockets?.size ?? 0;
    } catch {
        return 0;
    }
}

export default initSocketBridge;