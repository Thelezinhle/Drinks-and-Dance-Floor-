import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { supabase, db } from './services/database.js';
import { initializeFirebase, verifyFirebaseToken } from './middleware/firebase-auth.js';
import { initializeSupabaseAuth, verifySupabaseToken } from './middleware/supabase-auth.js';
import { initSupabaseAdmin, createOrUpdateUser, createOrder, getUserOrders, updateOrderStatus } from './services/supabase-admin.js';
import { initSocketBridge, emitToUser, broadcastToAll, getActiveConnections } from './services/socket-bridge.js';

// Load environment variables
dotenv.config();

// ============================================================================
// SUPABASE GUARD HELPER
// ============================================================================
/**
 * Safety helper to ensure Supabase client is initialized
 * Throws early if client is null/undefined
 */
function getSupabase() {
    if (!supabase) {
        throw new Error('Supabase client not initialized. Check SUPABASE_URL and SUPABASE_ANON_KEY.');
    }
    return supabase;
}

// Initialize Firebase
initializeFirebase();

// Initialize Supabase Admin
initSupabaseAdmin();

// Initialize Supabase Auth
initializeSupabaseAuth();

// Initialize Express app
const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
    cors: {
        origin: process.env.SOCKET_IO_CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
        credentials: true,
    },
});

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Security middleware
app.use(helmet());
app.use(cors());

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Request logging middleware
app.use((_req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${_req.method} ${_req.path}`);
    next();
});

// Initialize Socket.io Bridge
initSocketBridge(io);

// ============================================================================
// HEALTH CHECK ENDPOINTS
// ============================================================================

app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: NODE_ENV,
        socket_connections: getActiveConnections(io),
    });
});

app.get('/health/db', async (_req, res): Promise<void> => {
    try {
        const client = getSupabase();
        const { error } = await client
            .from('users')
            .select('id', { count: 'exact' })
            .limit(1);

        if (error) {
            res.status(500).json({
                status: 'error',
                message: 'Database connection failed',
                error: error.message,
            });
            return;
        }

        res.json({
            status: 'connected',
            message: 'Database connection successful',
            timestamp: new Date().toISOString(),
        });
    } catch (error: any) {
        res.status(503).json({
            status: 'error',
            message: 'Database health check failed',
            error: error.message,
        });
    }
});

// ============================================================================
// API ROUTES - AUTHENTICATION & USER MANAGEMENT
// ============================================================================

/**
 * POST /api/auth/register
 * Register a new user with Firebase JWT
 */
app.post('/api/auth/register', verifyFirebaseToken, async (req: any, res) => {
    try {
        const { displayName, email, photoURL } = req.body;
        const uid = req.uid;

        // Create/update user in Supabase using Service Role Key
        const user = await createOrUpdateUser(uid, {
            id: uid,
            display_name: displayName,
            email,
            photo_url: photoURL,
            role: 'user',
            rating: 5.0,
        });

        res.json({
            success: true,
            user,
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/auth/me
 * Get current user profile (requires Firebase JWT)
 */
app.get('/api/auth/me', verifyFirebaseToken, async (req: any, res) => {
    try {
        const user = await db.getUser(req.uid);
        res.json(user);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================================================
// API ROUTES - ORDERS
// ============================================================================

/**
 * POST /api/orders
 * Create a new order (requires Supabase JWT)
 */
app.post('/api/orders', verifySupabaseToken, async (req: any, res) => {
    try {
        const { venue_id, items, notes } = req.body;
        const userId = req.userId;

        console.log('Creating order for user:', userId, 'venue:', venue_id);

        const order = await createOrder({
            user_id: userId,
            venue_id,
            items,
            notes,
        });

        console.log('Order created:', order);

        // Emit real-time update to user's connected sockets
        emitToUser(io, userId, 'order:created', {
            order: order[0],
            timestamp: new Date().toISOString(),
        });

        res.status(201).json(order[0]);
    } catch (error: any) {
        console.error('Order creation error:', error);
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/orders
 * Get current user's orders (requires Supabase JWT)
 */
app.get('/api/orders', verifySupabaseToken, async (req: any, res) => {
    try {
        const orders = await getUserOrders(req.userId);
        res.json(orders);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * GET /api/orders/:id
 * Get order details
 */
app.get('/api/orders/:id', async (req, res) => {
    try {
        const client = getSupabase();
        const { data, error } = await client
            .from('orders')
            .select('*')
            .eq('id', req.params.id)
            .single();

        if (error) throw error;
        res.json(data);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * PATCH /api/orders/:id/status
 * Update order status (requires Supabase JWT)
 */
app.patch('/api/orders/:id/status', verifySupabaseToken, async (req: any, res) => {
    try {
        const { status } = req.body;
        const order = await updateOrderStatus(req.params.id, status);

        // Broadcast update to all connected clients
        broadcastToAll(io, 'order:updated', {
            orderId: req.params.id,
            status,
            timestamp: new Date().toISOString(),
        });

        res.json(order[0]);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================================================
// API ROUTES - VENUES & PRODUCTS
// ============================================================================

// Users endpoints (to be implemented)
app.get('/api/users/:id', async (req, res) => {
    try {
        const user = await db.getUser(req.params.id);
        res.json(user);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Venues endpoints (to be implemented)
app.get('/api/venues', async (_req, res) => {
    try {
        const venues = await db.getAllVenues();
        res.json(venues);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================================================
// WEBSOCKET EVENTS (Real-time features via Socket.io Bridge)
// ============================================================================

// Note: Socket.io Bridge is initialized above and handles:
// - Firebase UID authentication
// - Order updates subscription
// - Location updates subscription
// - Broadcast functionality

// Additional real-time features can be added here as needed

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler
app.use((req, _res) => {
    _res.status(404).json({
        error: 'Not found',
        path: req.path,
    });
});

// Error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        error: err.message || 'Internal server error',
        ...(NODE_ENV === 'development' && { stack: err.stack }),
    });
});

// ============================================================================
// SERVER STARTUP
// ============================================================================

const startServer = async () => {
    try {
        // Test Supabase connection
        console.log('🔌 Testing Supabase connection...');
        const client = getSupabase();
        const { error } = await client.from('users').select('count()').limit(1);

        if (error) {
            console.warn('⚠️ Supabase tables not yet created:', error.message);
            console.warn('To set up tables, run the SQL schema in Supabase Dashboard:');
            console.warn('  1. Go to SQL Editor in Supabase');
            console.warn('  2. Copy content from backend/src/database/schema.sql');
            console.warn('  3. Run the query');
        } else {
            console.log('✅ Supabase connection successful');
        }

        // Start HTTP server regardless
        httpServer.listen(PORT, () => {
            console.log(`
╔════════════════════════════════════════════════════════════╗
║  🍸 Drinks on the Dance Floor - Backend Server Started      ║
╚════════════════════════════════════════════════════════════╝
  
  Environment: ${NODE_ENV}
  Port: ${PORT}
  WebSocket: ws://localhost:${PORT}
  
  Available endpoints:
  • GET /health
  • GET /health/db
  • GET /api/venues
  • GET /api/users/:id
  • GET /api/orders/:id
  
  Documentation: Check SUPABASE_SETUP.md for full setup guide
      `);
        });
    } catch (error: any) {
        console.warn('⚠️ Supabase initialization warning:', error.message);
        // Still start the server even if Supabase isn't ready
        httpServer.listen(PORT, () => {
            console.log(`
╔════════════════════════════════════════════════════════════╗
║  🍸 Drinks on the Dance Floor - Backend Server Started      ║
╚════════════════════════════════════════════════════════════╝
  
  Environment: ${NODE_ENV}
  Port: ${PORT}
  WebSocket: ws://localhost:${PORT}
  
  ⚠️  Supabase not configured - database features disabled
  
  To enable database:
  1. Go to Supabase Dashboard SQL Editor
  2. Run backend/src/database/schema.sql
  
  Documentation: Check SUPABASE_SETUP.md for full setup guide
      `);
        });
    }
};

// Start the server
startServer();

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down gracefully...');
    httpServer.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});

export default app;
