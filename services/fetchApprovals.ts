import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export const fetchPdsmApprovalApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    fetchPdsmApprovals: builder.mutation<any, any>({
      query: (payload) => ({
        url: ApiConstant.FETCH_APPROVALS,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),
  }),
});

export const { useFetchPdsmApprovalsMutation } = fetchPdsmApprovalApi;



