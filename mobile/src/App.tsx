import React, { useEffect } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { store } from './redux/store';
import { checkAuthStatus } from './redux/authSlice';
import { RootNavigator } from './navigation/RootNavigator';
import { AppDispatch } from './redux/store';
import { initializeApiClient } from './services/api-service';

const AppContent = () => {
    const dispatch = useDispatch<AppDispatch>();

    useEffect(() => {
        // Initialize API client with Supabase authentication
        initializeApiClient();
        
        // Check if user is already authenticated on app startup
        dispatch(checkAuthStatus());
    }, [dispatch]);

    return <RootNavigator />;
};

export default function App() {
    return (
        <Provider store={store}>
            <AppContent />
        </Provider>
    );
}
