import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fetchVenues, fetchVenueById, searchVenues, fetchVenuesByCity, fetchVenuesByType, Venue } from '../services/venues-service';

interface VenuesState {
    venues: Venue[];
    selectedVenue: Venue | null;
    isLoading: boolean;
    error: string | null;
    searchResults: Venue[];
    filters: {
        city: string | null;
        type: string | null;
    };
}

const initialState: VenuesState = {
    venues: [],
    selectedVenue: null,
    isLoading: false,
    error: null,
    searchResults: [],
    filters: {
        city: null,
        type: null,
    },
};

export const getVenues = createAsyncThunk(
    'venues/getVenues',
    async (_, { rejectWithValue }) => {
        try {
            const venues = await fetchVenues();
            return venues;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

export const getVenueById = createAsyncThunk(
    'venues/getVenueById',
    async (venueId: string, { rejectWithValue }) => {
        try {
            const venue = await fetchVenueById(venueId);
            return venue;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

export const searchVenuesAsync = createAsyncThunk(
    'venues/searchVenues',
    async (searchTerm: string, { rejectWithValue }) => {
        try {
            const results = await searchVenues(searchTerm);
            return results;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

export const getVenuesByCity = createAsyncThunk(
    'venues/getVenuesByCity',
    async (city: string, { rejectWithValue }) => {
        try {
            const venues = await fetchVenuesByCity(city);
            return venues;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

export const getVenuesByType = createAsyncThunk(
    'venues/getVenuesByType',
    async (venueType: string, { rejectWithValue }) => {
        try {
            const venues = await fetchVenuesByType(venueType);
            return venues;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    }
);

const venuesSlice = createSlice({
    name: 'venues',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
        clearSelectedVenue: (state) => {
            state.selectedVenue = null;
        },
        setCity: (state, action: PayloadAction<string | null>) => {
            state.filters.city = action.payload;
        },
        setType: (state, action: PayloadAction<string | null>) => {
            state.filters.type = action.payload;
        },
    },
    extraReducers: (builder) => {
        // Get Venues
        builder.addCase(getVenues.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(getVenues.fulfilled, (state, action) => {
            state.isLoading = false;
            state.venues = action.payload;
        });
        builder.addCase(getVenues.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });

        // Get Venue By ID
        builder.addCase(getVenueById.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(getVenueById.fulfilled, (state, action) => {
            state.isLoading = false;
            state.selectedVenue = action.payload;
        });
        builder.addCase(getVenueById.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });

        // Search Venues
        builder.addCase(searchVenuesAsync.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(searchVenuesAsync.fulfilled, (state, action) => {
            state.isLoading = false;
            state.searchResults = action.payload;
        });
        builder.addCase(searchVenuesAsync.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });

        // Get Venues By City
        builder.addCase(getVenuesByCity.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(getVenuesByCity.fulfilled, (state, action) => {
            state.isLoading = false;
            state.venues = action.payload;
            state.filters.city = null; // Reset after loading
        });
        builder.addCase(getVenuesByCity.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });

        // Get Venues By Type
        builder.addCase(getVenuesByType.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(getVenuesByType.fulfilled, (state, action) => {
            state.isLoading = false;
            state.venues = action.payload;
            state.filters.type = null; // Reset after loading
        });
        builder.addCase(getVenuesByType.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });
    },
});

export const { clearError, clearSelectedVenue, setCity, setType } = venuesSlice.actions;
export default venuesSlice.reducer;
