import { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

// Extended Express Request with Supabase user
export interface SupabaseRequest extends Request {
    user?: {
        id: string;
        email?: string;
    };
    userId?: string;
}

// Initialize Supabase Admin Client
let supabaseAdmin: any = null;

export function initializeSupabaseAuth() {
    try {
        const url = process.env.SUPABASE_URL;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!url || !serviceKey) {
            console.warn('⚠️ Supabase auth not configured. Skipping Supabase auth middleware.');
            return;
        }

        supabaseAdmin = createClient(url, serviceKey, {
            auth: {
                persistSession: false,
                autoRefreshToken: false,
            },
        });

        console.log('✅ Supabase Auth Middleware initialized');
    } catch (error: any) {
        console.warn('⚠️ Supabase auth initialization failed:', error?.message);
    }
}

/**
 * Middleware to verify Supabase JWT tokens
 * Extracts token from "Authorization: Bearer <token>" header
 */
export async function verifySupabaseToken(
    req: SupabaseRequest,
    res: Response,
    next: NextFunction,
) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Missing or invalid Authorization header',
            });
        }

        const token = authHeader.substring(7);

        if (!supabaseAdmin) {
            console.warn('Supabase not initialized, attempting to verify token manually');
            
            // Fallback: Try to decode JWT manually (basic validation)
            try {
                const parts = token.split('.');
                if (parts.length !== 3) {
                    throw new Error('Invalid token format');
                }
                
                // Decode payload (without signature verification for demo)
                const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString());
                
                if (payload.sub) {
                    req.userId = payload.sub;
                    req.user = {
                        id: payload.sub,
                        email: payload.email,
                    };
                    return next();
                }
            } catch (error) {
                console.error('Token decode error:', error);
            }

            return res.status(503).json({
                error: 'Service Unavailable',
                message: 'Supabase not configured',
            });
        }

        // Verify token with Supabase
        const { data, error } = await supabaseAdmin.auth.getUser(token);

        if (error || !data.user) {
            console.error('Token verification failed:', error);
            return res.status(401).json({
                error: 'Unauthorized',
                message: 'Invalid or expired token',
            });
        }

        req.userId = data.user.id;
        req.user = {
            id: data.user.id,
            email: data.user.email,
        };

        next();
    } catch (error: any) {
        console.error('Auth middleware error:', error);
        return res.status(401).json({
            error: 'Unauthorized',
            message: error?.message || 'Authentication failed',
        });
    }
}
