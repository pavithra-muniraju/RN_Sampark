import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export const listAllActivityApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        getListAllActivity: builder.mutation({
            query: (payload) => ({
                url: ApiConstant.LIST_ALL_ACTIVITIES,
                method: "POST",
                body: {
                    data: encrypt(JSON.stringify(payload)),
                },
            }),
        }),
    }),
});
export const submitActivityApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        submitActivity: builder.mutation({
            query: (payload) => ({
                url: ApiConstant.SUBMIT_ACTIVITY,
                method: "POST",
                body: {
                    data: encrypt(JSON.stringify(payload)),
                },
            }),
            transformResponse: (response: any) => {
                // If the code reaches here, it's a 2xx success response.
                // We'll normalize it to a success object regardless of whether it's a string or object.
                let message = "Activity submitted successfully!";
                let success = true;

                if (typeof response === "string") {
                    message = response;
                } else if (response && typeof response === "object") {
                    message = response.message || response.Response || response.msg || JSON.stringify(response);
                    if (response.success === false || response.status === "error") {
                        success = false;
                    }
                }

                return { success, message };
            }
        }),
    }),
});

export const { useGetListAllActivityMutation } = listAllActivityApi;
export const { useSubmitActivityMutation } = submitActivityApi;
