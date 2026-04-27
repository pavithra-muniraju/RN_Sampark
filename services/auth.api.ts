
import { ApiConstant } from '@services/apiEndPoints';
import { getMobileNumber, saveLoginTime } from '@services/authStorage';
import { baseApi } from '@services/baseApi';
import { encrypt } from '@services/EncryptionHelper';

export const authApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    login: builder.mutation<any, any>({
      query: (payload) => ({
        url: ApiConstant.LOGIN,
        method: 'POST',
        body: { data: encrypt(JSON.stringify(payload)) },
      }),
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await queryFulfilled;
          await saveLoginTime(Date.now());
        } catch {}
      },
    }),

    // Optional: keep this if you want to call refresh manually sometimes
    // But the automatic reauth is already in baseQueryWithReauth
    refreshToken: builder.mutation<any, void>({
      queryFn: async () => {
        const mobile = await getMobileNumber();
        if (!mobile) {
          return { error: { status: 'CUSTOM_ERROR', error: 'No mobile_no' } };
        }
        return { data: null };
      },
    }),
    logout: builder.mutation<any, any>({
      query: (payload) => ({
        url: ApiConstant.LOGOUT,
        method: 'POST',
        body: { data: encrypt(JSON.stringify(payload)) },
      }),
    }),
    getHierarchy: builder.mutation<any, {userCode: string}>({
      query: (payload) => ({
        url: `${ApiConstant.GET_USER_HIERARCHY}`,
        method: 'POST',
        body: { data: encrypt(JSON.stringify(payload)) },
      }),
    }),
  }),
});

export const { useLoginMutation, useGetHierarchyMutation, useLogoutMutation } = authApi;