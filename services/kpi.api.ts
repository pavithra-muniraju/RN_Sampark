import Constants from "expo-constants";
import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { decrypt, encrypt } from "./EncryptionHelper";


const {
    DRUTA_API_URL,
    DRUTA_APIM_SUBSCRIPTION_KEY,
} = Constants.expoConfig?.extra ?? {};

const KPI_BREAKUP_CONFIG = {
    URL: `${DRUTA_API_URL}/api/getKpiDetails`,
    SUBSCRIPTION_KEY: DRUTA_APIM_SUBSCRIPTION_KEY,
    APP_ID: "External",
    SPECIFIC_APP_ID: "Sampark",
    X_CONSUMER_USERNAME: "sampark"
};

export const kpiApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getKpiDetails: builder.mutation({
            query: (payload) => ({
                url: ApiConstant.KPI_DETAILS,
                method: "POST",
                body: {
                    data: encrypt(JSON.stringify(payload)),
                },
            }),
        }),
        getBeatPlanAdherence: builder.mutation({
            query: (payload) => ({
                url: ApiConstant.BEAT_PLAN_ADHERENCE,
                method: "POST",
                body: {
                    data: encrypt(JSON.stringify(payload)),
                },
            }),
        }),
        getKpiBreakupDetails: builder.mutation({
            query: (payload) => ({
                url: KPI_BREAKUP_CONFIG.URL,
                method: "POST",
                headers: {
                    'ocp-apim-subscription-key': KPI_BREAKUP_CONFIG.SUBSCRIPTION_KEY,
                    'AppId': KPI_BREAKUP_CONFIG.APP_ID,
                    'SpecificAppId': KPI_BREAKUP_CONFIG.SPECIFIC_APP_ID,
                    'X-CONSUMER-USERNAME': KPI_BREAKUP_CONFIG.X_CONSUMER_USERNAME,
                },
                body: {
                    data: payload,
                },
            }),
            transformResponse: (response: any) => {
                let parsed = response;
                if (typeof response === "string") {
                    try { parsed = JSON.parse(response); } catch { }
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

export const { useGetKpiDetailsMutation, useGetBeatPlanAdherenceMutation, useGetKpiBreakupDetailsMutation } = kpiApi;
