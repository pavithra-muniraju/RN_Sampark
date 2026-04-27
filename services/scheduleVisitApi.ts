import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export const scheduleVisitApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    scheduleVisit: builder.mutation({
      query: (payload) => ({
        url: ApiConstant.SCHEDULE_VISIT,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),
  }),
});

export const { useScheduleVisitMutation } = scheduleVisitApi;
