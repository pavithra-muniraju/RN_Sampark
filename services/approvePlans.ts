import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export const approvePlansApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    approvePlans: builder.mutation<any, any>({
      query: (payload) => ({
        url: ApiConstant.APPROVE_PLANS,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),
  }),
});

export const { useApprovePlansMutation } = approvePlansApi;



