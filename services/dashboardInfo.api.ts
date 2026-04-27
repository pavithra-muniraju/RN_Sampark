import Constants from "expo-constants";
import { baseApi } from "./baseApi";
import { decrypt } from "./EncryptionHelper";

const {
    DRUTA_API_URL,
    DRUTA_APIM_SUBSCRIPTION_KEY,
} = Constants.expoConfig?.extra ?? {};


const CONFIG = {
    URL: `${DRUTA_API_URL}/api/getDashboardInfo`,
    SUBSCRIPTION_KEY: DRUTA_APIM_SUBSCRIPTION_KEY,
    APP_ID: "External",
    SPECIFIC_APP_ID: "Sampark",
};

export const dashboardInfoApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getDashboardInfo: builder.query<any, { code: string; startDate: string; endDate: string }>({
      query: (payload) => ({
        url: CONFIG.URL,
        method: "POST",
        headers: {
            AppId: CONFIG.APP_ID,
            SpecificAppId: CONFIG.SPECIFIC_APP_ID,
            "ocp-apim-subscription-key": CONFIG.SUBSCRIPTION_KEY,
        },
        body: {
          data: payload,
        },
      }),
      transformResponse: (response: any) => {
        let parsed = response;
        if (typeof response === "string") {
            try { parsed = JSON.parse(response); } catch {}
        }

        if (parsed?.decrypted) {
            return parsed.decrypted;
        }

        if (parsed?.data && typeof parsed.data === "string") {
            return decrypt(parsed.data);
        }

        return parsed;
      }
    }),
  }),
});

export const { useGetDashboardInfoQuery } = dashboardInfoApi;
