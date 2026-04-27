import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

// This endpoint lives on the Azure Functions host, not the UAT APIM base URL
const FETCH_ATTENDANCE_URL =
  "https://hmcl-funapp-sampark-nprod-ci-01t-ayenaxayc7bhbaeg.centralindia-01.azurewebsites.net/api/fetchAttendance";

export const fetchAttendanceApi = baseApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (builder) => ({
    // 🔴 OLD (keep as-is)
    fetchAttendance: builder.mutation<
      any,
      { userCode: string; year: number; month: number }
    >({
      query: (payload) => ({
        url: FETCH_ATTENDANCE_URL,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),
    }),

    // ✅ NEW (use this going forward)
    getAttendance: builder.query<
      any,
      { userCode: string; year: number; month: number }
    >({
      query: (payload) => ({
        url: FETCH_ATTENDANCE_URL,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify(payload)),
        },
      }),

      // 🔥 Cache config
      keepUnusedDataFor: 300, // cache for 5 mins
    }),
  }),
});

export const {
  useFetchAttendanceMutation,   // old
  useGetAttendanceQuery,       // new ✅
} = fetchAttendanceApi;