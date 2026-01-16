import { Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

// Extended Express Request with Firebase user
export interface FirebaseRequest extends Request {
    user?: admin.auth.DecodedIdToken;
    uid?: string;
}

// Initialize Firebase Admin SDK
let firebaseInitialized = false;

export function initializeFirebase() {
    if (firebaseInitialized) return;
    firebaseInitialized = true; // Mark as initialized upfront to prevent retries

    try {
        const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
        if (!serviceAccountKey || serviceAccountKey === '{"type":"service_account","project_id":"your-project","private_key":"YOUR_PRIVATE_KEY"}') {
            console.warn(
                '⚠️ FIREBASE_SERVICE_ACCOUNT_KEY not configured properly. Firebase authentication disabled.',
            );
            return;
        }

        let serviceAccount: any;
        try {
            serviceAccount = JSON.parse(serviceAccountKey);
        } catch (parseError) {
            console.warn('⚠️ Invalid Firebase service account JSON. Firebase disabled.');
            return;
        }

        if (!serviceAccount || typeof serviceAccount !== 'object' || !serviceAccount.private_key) {
            console.warn('⚠️ Firebase service account is incomplete (missing private_key). Firebase disabled.');
            return;
        }

        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
            projectId: process.env.FIREBASE_PROJECT_ID || serviceAccount.project_id,
        });

        console.log('✅ Firebase Admin SDK initialized');
    } catch (error: any) {
        console.warn('⚠️ Firebase initialization skipped:', error?.message || String(error));
    }
}

/**
 * Middleware to verify Firebase JWT tokens
 * Extracts token from "Authorization: Bearer <token>" header
 */
export async function verifyFirebaseToken(
    req: FirebaseRequest,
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

        if (!firebaseInitialized) {
            return res.status(503).json({
                error: 'Service Unavailable',
                message: 'Firebase not configured',
            });
        }

        const decodedToken = await admin.auth().verifyIdToken(token);
        req.user = decodedToken;
        req.uid = decodedToken.uid;

        next();
    } catch (error: any) {
        console.error('Firebase token verification failed:', error.message);
        return res.status(401).json({
            error: 'Unauthorized',
            message: 'Invalid or expired token',
        });
    }
}

/**
 * Middleware to verify Firebase token (optional)
 * If token is present and valid, attaches user. Otherwise continues.
 */
export async function verifyFirebaseTokenOptional(
    req: FirebaseRequest,
    res: Response,
    next: NextFunction,
) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return next();
        }

        const token = authHeader.substring(7);

        if (!firebaseInitialized) {
            return next();
        }

        const decodedToken = await admin.auth().verifyIdToken(token);
        req.user = decodedToken;
        req.uid = decodedToken.uid;

        next();
    } catch (error) {
        // Optional auth, so we just continue
        next();
    }
}

export default verifyFirebaseToken;
