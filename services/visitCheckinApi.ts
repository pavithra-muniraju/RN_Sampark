import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export const visitCheckinApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    visitCheckin: builder.mutation({
      query: (payload) => ({
        url: ApiConstant.VISIT_CHECKIN,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
        // async onQueryStarted(_, { queryFulfilled }) {
        //       try {
        //         await queryFulfilled;
        //         await saveCheckinTime(Date.now()); // ✅ CORRECT
        //       } catch {
        //         // login failed
        //       }
        //     },
    }),
  }),
});

export const { useVisitCheckinMutation } = visitCheckinApi;
