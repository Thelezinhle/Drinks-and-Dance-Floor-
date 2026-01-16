import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { supabase } from '../config/supabase';
import { User } from '@supabase/supabase-js';

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
}

const initialState: AuthState = {
    user: null,
    isAuthenticated: false,
    isLoading: true,
    error: null,
};

export const checkAuthStatus = createAsyncThunk(
    'auth/checkAuthStatus',
    async (_, { rejectWithValue }) => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            return session?.user || null;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    },
);

export const signUp = createAsyncThunk(
    'auth/signUp',
    async (
        { email, password, displayName }: { email: string; password: string; displayName: string },
        { rejectWithValue }
    ) => {
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        display_name: displayName,
                    },
                },
            });

            if (error) throw error;
            return data.user;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    },
);

export const signIn = createAsyncThunk(
    'auth/signIn',
    async (
        { email, password }: { email: string; password: string },
        { rejectWithValue }
    ) => {
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) throw error;
            return data.user;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    },
);

export const signOut = createAsyncThunk(
    'auth/signOut',
    async (_, { rejectWithValue }) => {
        try {
            const { error } = await supabase.auth.signOut();
            if (error) throw error;
            return null;
        } catch (error: any) {
            return rejectWithValue(error.message);
        }
    },
);

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        // Check Auth Status
        builder.addCase(checkAuthStatus.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(checkAuthStatus.fulfilled, (state, action) => {
            state.isLoading = false;
            state.user = action.payload;
            state.isAuthenticated = !!action.payload;
        });
        builder.addCase(checkAuthStatus.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
            state.isAuthenticated = false;
        });

        // Sign Up
        builder.addCase(signUp.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(signUp.fulfilled, (state, action) => {
            state.isLoading = false;
            state.user = action.payload;
            state.isAuthenticated = true;
        });
        builder.addCase(signUp.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });

        // Sign In
        builder.addCase(signIn.pending, (state) => {
            state.isLoading = true;
            state.error = null;
        });
        builder.addCase(signIn.fulfilled, (state, action) => {
            state.isLoading = false;
            state.user = action.payload;
            state.isAuthenticated = true;
        });
        builder.addCase(signIn.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });

        // Sign Out
        builder.addCase(signOut.pending, (state) => {
            state.isLoading = true;
        });
        builder.addCase(signOut.fulfilled, (state) => {
            state.isLoading = false;
            state.user = null;
            state.isAuthenticated = false;
        });
        builder.addCase(signOut.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload as string;
        });
    },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;
