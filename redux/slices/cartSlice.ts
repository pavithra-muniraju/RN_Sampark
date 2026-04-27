import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
    id: string;
    name: string;
    price: number;
    quantity: number;
    sku_external_id?: string;
    imageUrl?: string;
}

export interface CartState {
    items: CartItem[];
    totalAmount: number;
    totalItems: number;
    isCartCreated: boolean;
}

const initialState: CartState = {
    items: [],
    totalAmount: 0,
    totalItems: 0,
    isCartCreated: false,
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        createCartSession: (state) => {
            state.isCartCreated = true;
        },
        addToCart: (state, action: PayloadAction<CartItem>) => {
            const existingIndex = state.items.findIndex(
                (item) => item.id === action.payload.id
            );

            if (existingIndex >= 0) {
                state.items[existingIndex].quantity += action.payload.quantity;
            } else {
                state.items.push(action.payload);
            }

            // Recalculate totals
            state.totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
            state.totalAmount = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
        },
        removeFromCart: (state, action: PayloadAction<string>) => {
            state.items = state.items.filter((item) => item.id !== action.payload);

            // Recalculate totals
            state.totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
            state.totalAmount = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

            // Auto-reset session if empty
            if (state.items.length === 0) {
                state.isCartCreated = false;
            }
        },
        updateQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
            const index = state.items.findIndex((item) => item.id === action.payload.id);
            if (index >= 0) {
                if (action.payload.quantity > 0) {
                    state.items[index].quantity = action.payload.quantity;
                } else {
                    // Remove item if quantity is 0 or less
                    state.items.splice(index, 1);
                }
            }

            // Recalculate totals
            state.totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
            state.totalAmount = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

            // Auto-reset session if empty
            if (state.items.length === 0) {
                state.isCartCreated = false;
            }
        },
        clearCart: (state) => {
            state.items = [];
            state.totalAmount = 0;
            state.totalItems = 0;
            state.isCartCreated = false;
        },
    },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart, createCartSession } = cartSlice.actions;

export const selectCartItems = (state: { cart: CartState }) => state.cart.items;
export const selectCartTotalAmount = (state: { cart: CartState }) => state.cart.totalAmount;
export const selectCartTotalItems = (state: { cart: CartState }) => state.cart.totalItems;
export const selectIsCartCreated = (state: { cart: CartState }) => state.cart.isCartCreated;

export default cartSlice.reducer;
