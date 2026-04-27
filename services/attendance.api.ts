import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

export const attendanceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    saveAttendance: builder.mutation({
      query: (payload) => ({
        url: ApiConstant.ATTENDANCE,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),
  }),
});

export const { useSaveAttendanceMutation } = attendanceApi;
