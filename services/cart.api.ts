import { addToCart, CartItem, createCartSession, removeFromCart, updateQuantity } from "../redux/slices/cartSlice";
import { store } from "../store";
import { baseApi } from "./baseApi";

export const cartApi = baseApi.enhanceEndpoints({
    addTagTypes: ['Cart'],
}).injectEndpoints({
    endpoints: (builder) => ({
        getCart: builder.query<{ items: CartItem[], isCartCreated: boolean }, void>({
            // Mock: Return data from local store
            queryFn: () => {
                const state = store.getState();
                return { data: { items: state.cart.items, isCartCreated: state.cart.isCartCreated } };
            },
            providesTags: ['Cart'],
        }),
        addToCart: builder.mutation<CartItem, CartItem>({
            // Mock: Dispatch to local store
            queryFn: (payload) => {
                store.dispatch(addToCart(payload));
                return { data: payload };
            },
            invalidatesTags: ['Cart'],
        }),
        removeFromCart: builder.mutation<string, string>({
            // Mock: Dispatch to local store
            queryFn: (id) => {
                store.dispatch(removeFromCart(id));
                return { data: id };
            },
            invalidatesTags: ['Cart'],
        }),
        updateCartQuantity: builder.mutation<{ id: string, quantity: number }, { id: string, quantity: number }>({
            // Mock: Dispatch to local store
            queryFn: (payload) => {
                store.dispatch(updateQuantity(payload));
                return { data: payload };
            },
            invalidatesTags: ['Cart'],
        }),
        createCartSession: builder.mutation<boolean, void>({
            // Mock: Dispatch to local store
            queryFn: () => {
                store.dispatch(createCartSession());
                return { data: true };
            },
            invalidatesTags: ['Cart'],
        }),
    }),
});

export const {
    useGetCartQuery,
    useAddToCartMutation,
    useRemoveFromCartMutation,
    useUpdateCartQuantityMutation,
    useCreateCartSessionMutation,
} = cartApi;
