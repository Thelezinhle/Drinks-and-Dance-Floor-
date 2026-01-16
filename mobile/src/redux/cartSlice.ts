import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  category: string;
  imageUrl?: string;
  venueId: string;
}

export interface CartState {
  items: CartItem[];
  venueId: string | null;
  totalPrice: number;
  totalItems: number;
}

const initialState: CartState = {
  items: [],
  venueId: null,
  totalPrice: 0,
  totalItems: 0,
};

const calculateTotals = (items: CartItem[]) => {
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  return { totalPrice, totalItems };
};

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // Add item to cart
    addItemToCart: (
      state,
      action: PayloadAction<{
        productId: string;
        productName: string;
        price: number;
        category: string;
        imageUrl?: string;
        venueId: string;
      }>
    ) => {
      const { productId, venueId } = action.payload;

      // Check if switching venues
      if (state.venueId && state.venueId !== venueId) {
        // Clear cart when switching venues
        state.items = [];
        state.venueId = venueId;
      } else if (!state.venueId) {
        state.venueId = venueId;
      }

      // Check if item already in cart
      const existingItem = state.items.find((item) => item.productId === productId);

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          productId,
          productName: action.payload.productName,
          price: action.payload.price,
          quantity: 1,
          category: action.payload.category,
          imageUrl: action.payload.imageUrl,
          venueId,
        });
      }

      const { totalPrice, totalItems } = calculateTotals(state.items);
      state.totalPrice = totalPrice;
      state.totalItems = totalItems;
    },

    // Remove item from cart
    removeItemFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.productId !== action.payload);

      const { totalPrice, totalItems } = calculateTotals(state.items);
      state.totalPrice = totalPrice;
      state.totalItems = totalItems;

      // Clear venue if cart is empty
      if (state.items.length === 0) {
        state.venueId = null;
      }
    },

    // Update item quantity
    updateItemQuantity: (
      state,
      action: PayloadAction<{ productId: string; quantity: number }>
    ) => {
      const item = state.items.find((item) => item.productId === action.payload.productId);

      if (item) {
        if (action.payload.quantity <= 0) {
          state.items = state.items.filter((item) => item.productId !== action.payload.productId);
        } else {
          item.quantity = action.payload.quantity;
        }
      }

      const { totalPrice, totalItems } = calculateTotals(state.items);
      state.totalPrice = totalPrice;
      state.totalItems = totalItems;

      if (state.items.length === 0) {
        state.venueId = null;
      }
    },

    // Clear entire cart
    clearCart: (state) => {
      state.items = [];
      state.venueId = null;
      state.totalPrice = 0;
      state.totalItems = 0;
    },

    // Get cart summary
    getCartSummary: (state) => {
      return {
        items: state.items,
        totalPrice: state.totalPrice,
        totalItems: state.totalItems,
        venueId: state.venueId,
      };
    },
  },
});

export const { addItemToCart, removeItemFromCart, updateItemQuantity, clearCart, getCartSummary } =
  cartSlice.actions;
export default cartSlice.reducer;
