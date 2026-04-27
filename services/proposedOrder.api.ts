import Constants from "expo-constants";
import { baseApi } from "./baseApi";
import { decrypt } from "./EncryptionHelper";

const {
    DRUTA_API_URL,
    DRUTA_APIM_SUBSCRIPTION_KEY,
} = Constants.expoConfig?.extra ?? {};

// API Configuration for specific endpoint
const CONFIG = {
    URL: `${DRUTA_API_URL}/api/getBrProposedOrderDetail`,
    SUBSCRIPTION_KEY: DRUTA_APIM_SUBSCRIPTION_KEY,
    APP_ID: "External",
    SPECIFIC_APP_ID: "Sampark",
};

export const proposedOrderApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getProposedOrderDetails: builder.mutation<any, any>({
            query: (payload) => ({
                url: CONFIG.URL,
                method: "POST",
                headers: {
                    "AppId": CONFIG.APP_ID,
                    "SpecificAppId": CONFIG.SPECIFIC_APP_ID,
                    "ocp-apim-subscription-key": CONFIG.SUBSCRIPTION_KEY
                },
                body: {
                    data: payload,
                },
            }),
            transformResponse: (response: any) => {
                let parsedResponse = response;
                if (typeof response === 'string') {
                    try {
                        parsedResponse = JSON.parse(response);
                    } catch (e) {
                        console.error('Failed to parse response:', e);
                    }
                }

                if (parsedResponse?.response) {
                    return decrypt(parsedResponse.response);
                }

                if (parsedResponse?.data && typeof parsedResponse.data === 'string') {
                    return decrypt(parsedResponse.data);
                }

                return parsedResponse;
            }
        }),
    }),
});

export const { useGetProposedOrderDetailsMutation } = proposedOrderApi;



