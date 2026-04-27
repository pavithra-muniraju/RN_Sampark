import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export const fetchPdsmTeamApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    fetchPdsmTeam: builder.mutation<any, any>({
      query: (payload) => ({
        url: ApiConstant.FETCH_PDSM_TEAM,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),
    getPdsmTeamList: builder.query<any, any>({
      query: (payload) => ({
        url: ApiConstant.FETCH_PDSM_TEAM,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),
  }),
});

export const { useFetchPdsmTeamMutation, useGetPdsmTeamListQuery } = fetchPdsmTeamApi;



