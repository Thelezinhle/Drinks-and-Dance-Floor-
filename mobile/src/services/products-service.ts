import { supabase } from '../config/supabase';

export interface Product {
    id: string;
    venue_id: string;
    name: string;
    description: string | null;
    category: string;
    price: number;
    quantity_available: number;
    quantity_total: number;
    image_url: string | null;
    is_available: boolean;
    alcohol_percentage: number | null;
    allergens: string[] | null;
    created_at: string;
    updated_at: string;
}

/**
 * Fetch all products for a specific venue
 */
export const fetchProductsByVenue = async (venueId: string): Promise<Product[]> => {
    try {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('venue_id', venueId)
            .eq('is_available', true)
            .order('category', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (error: any) {
        console.error('Error fetching products:', error);
        throw error;
    }
};

/**
 * Fetch a single product by ID
 */
export const fetchProductById = async (productId: string): Promise<Product | null> => {
    try {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('id', productId)
            .single();

        if (error) throw error;
        return data;
    } catch (error: any) {
        console.error('Error fetching product:', error);
        throw error;
    }
};

/**
 * Search products by name within a venue
 */
export const searchProductsByName = async (
    venueId: string,
    searchTerm: string
): Promise<Product[]> => {
    try {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('venue_id', venueId)
            .eq('is_available', true)
            .ilike('name', `%${searchTerm}%`)
            .order('category', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (error: any) {
        console.error('Error searching products:', error);
        throw error;
    }
};

/**
 * Get products by category
 */
export const fetchProductsByCategory = async (
    venueId: string,
    category: string
): Promise<Product[]> => {
    try {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('venue_id', venueId)
            .eq('category', category)
            .eq('is_available', true)
            .order('name', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (error: any) {
        console.error('Error fetching products by category:', error);
        throw error;
    }
};

/**
 * Get all categories for a venue
 */
export const fetchCategoriesByVenue = async (venueId: string): Promise<string[]> => {
    try {
        const { data, error } = await supabase
            .from('products')
            .select('category')
            .eq('venue_id', venueId)
            .eq('is_available', true);

        if (error) throw error;
        
        // Get unique categories
        const uniqueCategories = [...new Set(data?.map((item: any) => item.category) || [])];
        return uniqueCategories;
    } catch (error: any) {
        console.error('Error fetching categories:', error);
        throw error;
    }
};

/**
 * Get alcoholic beverages only
 */
export const fetchAlcoholicProducts = async (venueId: string): Promise<Product[]> => {
    try {
        const { data, error } = await supabase
            .from('products')
            .select('*')
            .eq('venue_id', venueId)
            .eq('is_available', true)
            .not('alcohol_percentage', 'is', null)
            .order('name', { ascending: true });

        if (error) throw error;
        return data || [];
    } catch (error: any) {
        console.error('Error fetching alcoholic products:', error);
        throw error;
    }
};
