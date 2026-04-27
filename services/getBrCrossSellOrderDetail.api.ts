import Constants from "expo-constants";
import { baseApi } from "./baseApi";
import { decrypt } from "./EncryptionHelper";

const {
    DRUTA_API_URL,
    DRUTA_APIM_SUBSCRIPTION_KEY,
} = Constants.expoConfig?.extra ?? {};

const CONFIG = {
    URL: `${DRUTA_API_URL}/api/getBrCrossSellOrderDetail`,
    SUBSCRIPTION_KEY: DRUTA_APIM_SUBSCRIPTION_KEY,
    APP_ID: "External",
    SPECIFIC_APP_ID: "Sampark",
};

export interface CrossSellRequest {
    retailerCode: string;
    month: string;
}

export interface CrossSellItem {
    skuCode: string;
    quantity: number;
}

export interface CrossSellResponse {
    data: CrossSellItem[];
    errors: any;
}

export const crossSellApi = baseApi.injectEndpoints({
    overrideExisting: true,
    endpoints: (builder) => ({
        getBrCrossSellOrderDetail: builder.mutation<
            CrossSellResponse,
            CrossSellRequest
        >({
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
                /**
                 * Expected encrypted success response:
                 * {
                 *   data: "ENCRYPTED_STRING",
                 *   errors: null
                 * }
                 */

                if (response?.data && typeof response.data === "string") {
                    const decrypted = decrypt(response.data);

                    // decrypt might return string → parse if needed
                    const parsed =
                        typeof decrypted === "string"
                            ? JSON.parse(decrypted)
                            : decrypted;

                    return parsed;
                }

                // validation / error cases
                if (response?.errors) {
                    return response;
                }

                return response;
            },
        }),
    }),
});

export const { useGetBrCrossSellOrderDetailMutation } =
    crossSellApi;