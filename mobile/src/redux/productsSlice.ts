import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
    fetchProductsByVenue,
    fetchProductById,
    searchProductsByName,
    fetchProductsByCategory,
    fetchCategoriesByVenue,
    Product,
} from '../services/products-service';

interface ProductsState {
    products: Product[];
    selectedProduct: Product | null;
    isLoading: boolean;
    error: string | null;
    searchResults: Product[];
    categories: string[];
    selectedCategory: string | null;
    currentVenueId: string | null;
}

const initialState: ProductsState = {
    products: [],
    selectedProduct: null,
    isLoading: false,
    error: null,
    searchResults: [],
    categories: [],
    selectedCategory: null,
    currentVenueId: null,
};

export const getProductsByVenue = createAsyncThunk(
    'products/getProductsByVenue',
    async (venueId: string, { rejectWithValue }) => {
        try {
            const products = await fetchProductsByVenue(venueId);
            return { products, venueId };
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

export const getProductById = createAsyncThunk(
    'products/getProductById',
    async (productId: string, { rejectWithValue }) => {
        try {
            const product = await fetchProductById(productId);
            return product;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

export const searchProducts = createAsyncThunk(
    'products/searchProducts',
    async ({ venueId, searchTerm }: { venueId: string; searchTerm: string }, { rejectWithValue }) => {
        try {
            const results = await searchProductsByName(venueId, searchTerm);
            return results;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

export const getProductsByCategory = createAsyncThunk(
    'products/getProductsByCategory',
    async ({ venueId, category }: { venueId: string; category: string }, { rejectWithValue }) => {
        try {
            const products = await fetchProductsByCategory(venueId, category);
            return products;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

export const getCategories = createAsyncThunk(
    'products/getCategories',
    async (venueId: string, { rejectWithValue }) => {
        try {
            const categories = await fetchCategoriesByVenue(venueId);
            return categories;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

const productsSlice = createSlice({
    name: 'products',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        clearSelectedProduct: (state) => {
            state.selectedProduct = null;
        },
        setSelectedCategory: (state, action: PayloadAction<string | null>) => {
            state.selectedCategory = action.payload;
        },
    },
    extraReducers: (builder) => {
        // Get Products By Venue
        builder.addCase(getProductsByVenue.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(getProductsByVenue.fulfilled, (state, action) => {
            state.isLoading = false;
            state.products = action.payload.products;
            state.currentVenueId = action.payload.venueId;
        });
        builder.addCase(getProductsByVenue.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });

        // Get Product By ID
        builder.addCase(getProductById.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(getProductById.fulfilled, (state, action) => {
            state.isLoading = false;
            state.selectedProduct = action.payload;
        });
        builder.addCase(getProductById.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });

        // Search Products
        builder.addCase(searchProducts.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(searchProducts.fulfilled, (state, action) => {
            state.isLoading = false;
            state.searchResults = action.payload;
        });
        builder.addCase(searchProducts.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });

        // Get Products By Category
        builder.addCase(getProductsByCategory.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(getProductsByCategory.fulfilled, (state, action) => {
            state.isLoading = false;
            state.products = action.payload;
        });
        builder.addCase(getProductsByCategory.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });

        // Get Categories
        builder.addCase(getCategories.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(getCategories.fulfilled, (state, action) => {
            state.isLoading = false;
            state.categories = action.payload;
        });
        builder.addCase(getCategories.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });
    },
});

export const { clearError, clearSelectedProduct, setSelectedCategory } = productsSlice.actions;
export default productsSlice.reducer;
