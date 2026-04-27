import Constants from "expo-constants";
import { baseApi } from "./baseApi";

const {
    DRUTA_API_URL,
    DRUTA_APIM_SUBSCRIPTION_KEY,
} = Constants.expoConfig?.extra ?? {};

// API Configuration
const CONFIG = {
    PRODUCT: {
        URL: `${DRUTA_API_URL}/api/getProductMasterFile`,
        SUBSCRIPTION_KEY: DRUTA_APIM_SUBSCRIPTION_KEY,
        APP_ID: "External",
        SPECIFIC_APP_ID: "Sampark",
        X_CONSUMER_USERNAME: "sampark"
    }
}

export const getPartsFileApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        // Step 2: Get Product List
        getProductList: builder.query<any, void>({
            query: () => ({
                url: CONFIG.PRODUCT.URL, // Absolute URL overrides baseApi's baseUrl
                method: "GET",
                headers: {
                    "AppId": CONFIG.PRODUCT.APP_ID,
                    "SpecificAppId": CONFIG.PRODUCT.SPECIFIC_APP_ID,
                    "ocp-apim-subscription-key": CONFIG.PRODUCT.SUBSCRIPTION_KEY,
                    "X-Consumer-Username": CONFIG.PRODUCT.X_CONSUMER_USERNAME
                },
            }),
        }),
    }),
    overrideExisting: false,
});

export const { useLazyGetProductListQuery } = getPartsFileApi;