import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export interface VersionRequest {
  handset: "ANDROID" | "IOS";
  currentVersion: string;
}

export interface VersionResponse {
  data: {
    handset: string;
    mandateVersion: "Y" | "N";
    currentVersion: string;
    newVersion: string;
  };
  success: boolean;
}

export const versionApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    checkAppVersion: builder.mutation<VersionResponse, VersionRequest>({
      query: (payload) => ({
        url: ApiConstant.VERSION_CHECK,
        method: "POST",
        body: {
            data: encrypt(JSON.stringify(payload)),
          },
      }),
    }),
  }),
});

export const { useCheckAppVersionMutation } = versionApi;



