import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export const fetchOrdersApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    fetchOrders: builder.mutation<any, any>({
      query: (payload) => ({
        url: ApiConstant.FETCH_ORDERS,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),
  }),
});

export const { useFetchOrdersMutation } = fetchOrdersApi;



