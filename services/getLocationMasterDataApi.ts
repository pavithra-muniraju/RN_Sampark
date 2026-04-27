import Constants from "expo-constants";
import { baseApi } from "./baseApi";
import { decrypt } from "./EncryptionHelper";

const {
    DRUTA_API_URL,
    DRUTA_APIM_SUBSCRIPTION_KEY,
} = Constants.expoConfig?.extra ?? {};

const CONFIG = {
    URL: `${DRUTA_API_URL}/api/getLocationMasterData`,
    SUBSCRIPTION_KEY: DRUTA_APIM_SUBSCRIPTION_KEY,
    APP_ID: "External",
    SPECIFIC_APP_ID: "Sampark",
};

export const getLocationDataApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({

    getLocationData: builder.mutation<any, any>({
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
  let parsedResponse = response;

  if (typeof response === "string") {
    try {
      parsedResponse = JSON.parse(response);
    } catch {}
  }

  // decrypt first level
  if (parsedResponse?.data && typeof parsedResponse.data === "string") {

    const decrypted = decrypt(parsedResponse.data);

    return decrypted;   // already contains { data: { type, options } }

  }

  return parsedResponse;
}
    }),

  }),
});

export const { useGetLocationDataMutation } = getLocationDataApi;