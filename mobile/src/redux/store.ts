import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import venuesReducer from './venuesSlice';
import productsReducer from './productsSlice';
import cartReducer from './cartSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        venues: venuesReducer,
        products: productsReducer,
        cart: cartReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;
