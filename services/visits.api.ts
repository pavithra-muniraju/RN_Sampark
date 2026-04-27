import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export const visitsApi = baseApi.injectEndpoints({
   endpoints: (builder) => ({
      getVisits: builder.mutation({
        query: (payload) => ({
          url: ApiConstant.VISIT_LIST,
          method: "POST",
          body: {
            data: encrypt(JSON.stringify(payload)),
          },
        }),
      }),

      getSchedulesList: builder.mutation({
        query: (payload) => ({
          url: 'https://hmcl-funapp-sampark-nprod-ci-01t-ayenaxayc7bhbaeg.centralindia-01.azurewebsites.net'+ApiConstant.GET_SCHEDULE_VISIT_LIST,
          method: "POST",
          body: {
            data: encrypt(JSON.stringify(payload)),
          },
        }),
      })
    }),
});

export const { 
  useGetVisitsMutation,
  useGetSchedulesListMutation 
} = visitsApi;
