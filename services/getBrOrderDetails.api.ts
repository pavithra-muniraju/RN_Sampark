import Constants from "expo-constants";
import { baseApi } from "./baseApi";
import { decrypt } from "./EncryptionHelper";
const {
    DRUTA_API_URL,
    DRUTA_APIM_SUBSCRIPTION_KEY,
} = Constants.expoConfig?.extra ?? {};

// API Configuration for specific endpoint
const CONFIG = {
    URL: `${DRUTA_API_URL}/api/getBrOrdersDetails`,
    SUBSCRIPTION_KEY: DRUTA_APIM_SUBSCRIPTION_KEY,
    APP_ID: "External",
    SPECIFIC_APP_ID: "Sampark",
    X_CONSUMER_USERNAME: "Sampark"
};

export const getBrOrderDetailsApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getBrOrderDetails: builder.mutation<any, any>({
            query: (payload) => ({
                url: CONFIG.URL,
                method: "POST",
                headers: {
                    "AppId": CONFIG.APP_ID,
                    "SpecificAppId": CONFIG.SPECIFIC_APP_ID,
                    "ocp-apim-subscription-key": CONFIG.SUBSCRIPTION_KEY,
                    "X-Consumer-Username": CONFIG.X_CONSUMER_USERNAME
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
                    return {
                        ...parsedResponse,
                        data: decrypt(parsedResponse.data)
                    };
                }

                return parsedResponse;
            }
        }),
    }),
});

export const { useGetBrOrderDetailsMutation } = getBrOrderDetailsApi;



