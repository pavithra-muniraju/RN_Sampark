import Constants from "expo-constants";
import { baseApi } from "./baseApi";
import { decrypt } from "./EncryptionHelper";

const {
    DRUTA_API_URL,
    DRUTA_APIM_SUBSCRIPTION_KEY,
} = Constants.expoConfig?.extra ?? {};

const CONFIG = {
  URL: `${DRUTA_API_URL}/api/getRetailersSchemes`,
  SUBSCRIPTION_KEY: DRUTA_APIM_SUBSCRIPTION_KEY,
  APP_ID: "External",
  SPECIFIC_APP_ID: "Sampark",
};

export interface GetRetailersSchemeRequest {
  code: string;
  type: string;
  startDate: string;
  endDate: string;
}

export interface SchemeSummary {
  schemeName: string;
  retailTarget: string;
  retailActual: string;
  retailActualPercentage?: string;
}

export interface SlabDetail {
  slabMatrixId: string;
  schemeId: string;
  retailFromPercent: string;
  retailTillPercent: string;
  payoutAmount: string;
  retailerTarget: string;
  slabEndDate: string;
}

export interface GroupedRawData {
  schemeId: string;
  schemeType: string;
  schemeTypeId: string;
  schemeName?: string;
  retailTarget: number;
  retailActual: number;
  retailActualPercentage: number;
  incentiveAchieved: number;
  maxIncentiveAchievable: number;
  pdseName: string;
  pdseCode: string;
  customerCode: string;
  customerName: string;
  slabdetails?: SlabDetail[];
}

export interface RetailersSchemeResponse {
  allPdseSchemeSummary: SchemeSummary[];
  pdseAggregatedData: any[];
  groupedRawData: GroupedRawData[];
}

export interface RetailerSchemeItem {
  schemeId: string;
  schemeTypeId: string;
  schemeType: string | null;
  schemeName: string;
  basketName: string;
  retailerName: string;
  retailTarget: string;
  retailActual: string;
  retailActualPercentage: string;
  incentiveAchieved: string;
  maxIncentiveAchievable: string;
  slabdetails?: SlabDetail[];
}

export const retailerSchemeApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    getRetailersScheme: builder.mutation<
      RetailersSchemeResponse,
      GetRetailersSchemeRequest
    >({
      query: (payload) => ({
        url: CONFIG.URL,
        method: "POST",
        headers: {
          AppId: CONFIG.APP_ID,
          SpecificAppId: CONFIG.SPECIFIC_APP_ID,
          "ocp-apim-subscription-key": CONFIG.SUBSCRIPTION_KEY,
          "Content-Type": "application/json",
        },
        body: {
          data: payload,
        },
      }),

      transformResponse: (response: any) => {
        // 🔐 Case 1: encrypted inside response.data
        if (response?.data && typeof response.data === "string") {
          return decrypt(response.data); // ✅ this will return array
        }

        // 🔐 Case 2: encrypted full string response
        if (typeof response === "string") {
          try {
            const parsed = JSON.parse(response);
            if (parsed?.data) {
              return decrypt(parsed.data);
            }
            return parsed;
          } catch (e) {
            console.error('Failed to parse response:', e);
            return response;
          }
        }

        // ✅ Already decrypted
        return response;
      },
    }),
  }),
});

export const { useGetRetailersSchemeMutation } =
  retailerSchemeApi;