import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export const orderApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        placeOrder: builder.mutation({
            query: (payload) => ({
                url: ApiConstant.PLACE_ORDER,
                method: "POST",
                body: {
                    data: encrypt(JSON.stringify(payload)),
                },
            }),
        }),
    }),
});

export const {
    usePlaceOrderMutation,
} = orderApi;
