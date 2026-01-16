// User roles
export type UserRole = 'customer' | 'vendor' | 'bartender' | 'deliverer' | 'admin';

// User types
export interface User {
    id: string;
    email: string;
    phone: string;
    name: string;
    role: UserRole;
    avatar_url?: string;
    bio?: string;
    rating: number;
    total_orders: number;
    created_at: string;
    updated_at: string;
    is_active: boolean;
}

// Venue types
export interface Venue {
    id: string;
    name: string;
    description?: string;
    address: string;
    city: string;
    latitude: number;
    longitude: number;
    capacity: number;
    venue_type: 'bar' | 'nightclub' | 'concert_venue' | 'stadium' | 'theater' | 'function_center' | 'festival';
    tier: 'basic' | 'standard' | 'premium';
    owner_id: string;
    phone: string;
    website?: string;
    hours_open: string;
    hours_close: string;
    logo_url?: string;
    cover_image_url?: string;
    active: boolean;
    created_at: string;
    updated_at: string;
}

// Order types
export type OrderStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled' | 'failed';

export interface Order {
    id: string;
    customer_id: string;
    venue_id: string;
    deliverer_id?: string;
    bartender_id?: string;
    items: OrderItem[];
    total_price: number;
    status: OrderStatus;
    payment_method: 'card' | 'cash' | 'wallet';
    payment_status: 'pending' | 'completed' | 'failed' | 'refunded';
    special_instructions?: string;
    customer_location: { latitude: number; longitude: number };
    delivery_location?: { latitude: number; longitude: number };
    identification_method?: string;
    identification_data?: any;
    estimated_delivery_time?: number;
    actual_delivery_time?: number;
    rating?: number;
    review?: string;
    created_at: string;
    updated_at: string;
    completed_at?: string;
}

// Order item type
export interface OrderItem {
    id?: string;
    product_id: string;
    name: string;
    quantity: number;
    price: number;
    special_instructions?: string;
}

// Deliverer types
export type DelivererStatus = 'available' | 'busy' | 'on_break' | 'offline';

export interface Deliverer extends User {
    venue_id: string;
    status: DelivererStatus;
    current_location?: { latitude: number; longitude: number };
    current_order_id?: string;
    total_deliveries: number;
    earnings: number;
    vehicle_type: 'on_foot' | 'bicycle' | 'scooter' | 'motorcycle';
    license_plate?: string;
    document_verified: boolean;
    last_updated: string;
}

// Bartender types
export interface Bartender extends User {
    venue_id: string;
    station?: string;
    specialty?: string[];
    current_orders_count: number;
    total_orders_prepared: number;
}

// Product/Menu types
export interface Product {
    id: string;
    venue_id: string;
    name: string;
    description?: string;
    category: string;
    price: number;
    quantity_available: number;
    quantity_total: number;
    image_url?: string;
    is_available: boolean;
    alcohol_percentage?: number;
    allergens?: string[];
    created_at: string;
    updated_at: string;
}

// Location history
export interface LocationHistory {
    id: string;
    user_id: string;
    venue_id: string;
    latitude: number;
    longitude: number;
    accuracy?: number;
    created_at: string;
}

// Identification method types
export type IdentificationMethod =
    | 'visual_flash'
    | 'visual_image'
    | 'visual_flicker'
    | 'audio_pattern'
    | 'audio_custom'
    | 'audio_ultrasonic'
    | 'nfc'
    | 'bluetooth'
    | 'gps'
    | 'face_recognition'
    | 'clothing_description'
    | 'distinctive_features';

export interface Identification {
    id: string;
    order_id: string;
    method: IdentificationMethod;
    data: any;
    confirmed_by_customer: boolean;
    confirmed_by_deliverer: boolean;
    confirmed_at?: string;
    created_at: string;
}

// Transaction types
export interface Transaction {
    id: string;
    order_id: string;
    user_id: string;
    amount: number;
    currency: string;
    type: 'payment' | 'refund' | 'commission' | 'payout';
    status: 'pending' | 'completed' | 'failed';
    stripe_transaction_id?: string;
    created_at: string;
}

// Rating types
export interface Rating {
    id: string;
    order_id: string;
    rater_id: string;
    ratee_id: string;
    rating: number;
    review?: string;
    category: 'deliverer' | 'bartender' | 'venue';
    created_at: string;
}

// Analytics types
export interface Analytics {
    id: string;
    venue_id: string;
    date: string;
    total_orders: number;
    total_revenue: number;
    average_delivery_time: number;
    customer_satisfaction: number;
    peak_hours: string[];
    popular_items: string[];
    created_at: string;
}
