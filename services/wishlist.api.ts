import { Product } from '@/features/take-order/types';
import { addToWishlist, removeFromWishlist } from '@redux/slices/wishlistSlice';
import { baseApi } from '@services/baseApi';
import { store } from '@store';

export const wishlistApi = baseApi.enhanceEndpoints({
    addTagTypes: ['Wishlist'],
}).injectEndpoints({
    endpoints: (builder) => ({
        getWishlist: builder.query<Product[], void>({
            queryFn: () => {
                const state = store.getState();
                return { data: state.wishlist.items };
            },
            providesTags: ['Wishlist'],
        }),
        addToWishlist: builder.mutation<Product, Product>({
            queryFn: (payload) => {
                store.dispatch(addToWishlist(payload));
                return { data: payload };
            },
            invalidatesTags: ['Wishlist'],
        }),
        removeFromWishlist: builder.mutation<string, string>({
            queryFn: (id) => {
                store.dispatch(removeFromWishlist(id));
                return { data: id };
            },
            invalidatesTags: ['Wishlist'],
        }),
    }),
});

export const {
    useGetWishlistQuery,
    useAddToWishlistMutation,
    useRemoveFromWishlistMutation,
} = wishlistApi;
