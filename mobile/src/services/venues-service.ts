import { supabase } from '../config/supabase';

export interface Venue {
    id: string;
    name: string;
    description: string | null;
    address: string;
    city: string;
    latitude: number;
    longitude: number;
    capacity: number;
    venue_type: string;
    tier: string;
    owner_id: string;
    phone: string | null;
    website: string | null;
    hours_open: string | null;
    hours_close: string | null;
    logo_url: string | null;
    cover_image_url: string | null;
    active: boolean;
    created_at: string;
    updated_at: string;
}

/**
 * Fetch all active venues from Supabase
 */
export const fetchVenues = async (): Promise<Venue[]> => {
    try {
        const { data, error } = await supabase
            .from('venues')
            .select('*')
            .eq('active', true)
            .order('name', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (error: any) {
        console.error('Error fetching venues:', error);
        throw error;
    }
};

/**
 * Fetch a single venue by ID
 */
export const fetchVenueById = async (venueId: string): Promise<Venue | null> => {
    try {
        const { data, error } = await supabase
            .from('venues')
            .select('*')
            .eq('id', venueId)
            .single();

        if (error) throw error;
        return data;
    } catch (error: any) {
        console.error('Error fetching venue:', error);
        throw error;
    }
};

/**
 * Search venues by name or city
 */
export const searchVenues = async (searchTerm: string): Promise<Venue[]> => {
    try {
        const { data, error } = await supabase
            .from('venues')
            .select('*')
            .eq('active', true)
            .or(
                `name.ilike.%${searchTerm}%,city.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`
            )
            .order('name', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (error: any) {
        console.error('Error searching venues:', error);
        throw error;
    }
};

/**
 * Get venues by city
 */
export const fetchVenuesByCity = async (city: string): Promise<Venue[]> => {
    try {
        const { data, error } = await supabase
            .from('venues')
            .select('*')
            .eq('active', true)
            .eq('city', city)
            .order('name', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (error: any) {
        console.error('Error fetching venues by city:', error);
        throw error;
    }
};

/**
 * Get venues by type
 */
export const fetchVenuesByType = async (venueType: string): Promise<Venue[]> => {
    try {
        const { data, error } = await supabase
            .from('venues')
            .select('*')
            .eq('active', true)
            .eq('venue_type', venueType)
            .order('name', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (error: any) {
        console.error('Error fetching venues by type:', error);
        throw error;
    }
};
