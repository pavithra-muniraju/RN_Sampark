import { baseApi } from "@/services/baseApi";
import { encrypt } from "@/services/EncryptionHelper";

const HELP_SUPPORT_URL =
    "https://hmcl-funapp-sampark-nprod-ci-01t-ayenaxayc7bhbaeg.centralindia-01.azurewebsites.net/api/fetchHelpAndSupportInfo";

export const helpSupportApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        fetchHelpSupportInfo: builder.mutation<any, any>({
            query: (payload) => ({
                url: HELP_SUPPORT_URL,
                method: "POST",
                body: {
                    data: encrypt(JSON.stringify(payload)),
                },
            }),
        }),
    }),
});

export const { useFetchHelpSupportInfoMutation } = helpSupportApi;