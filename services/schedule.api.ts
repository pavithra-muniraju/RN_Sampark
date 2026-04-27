// src/services/scheduleApi.ts
import { AllCustomerResponse, VisitResponse } from "@/app/GlobalTypes";
import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

// Response interface (same for both cases)



// Request — make date optional
export interface TodayVisitsRequest {
  pdseCode?: number | string;
  date?: string | null;           // ← now optional, null = all customers
  visitStatus?: "PENDING" | "COMPLETE" | "ALL";
  customerType?: "MECHANIC" | "RETAILER" | "PROSPECT" | "ALL";
  sortBy?: "DISTANCE_NEAREST" | "DISTANCE_FARTHEST" | "LAST_VISIT_OLDEST" | "LAST_VISIT_RECENT" | null;
  latitude?: string;
  longitude?: string;
  // source?: "PDSE" | "PDSM";
  source?: string | null;
}

const scheduleApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTodayVisits: builder.query<(VisitResponse | AllCustomerResponse), TodayVisitsRequest>({
      query: (params) => {
        // Build payload — exclude date if not provided
        const payload: Partial<TodayVisitsRequest> = { ...params };
        if (params.date === null || params.date === undefined) {
          delete payload.date;
        }

        return {
          url: ApiConstant.SCHEDULE_TODAY_VISIT,
          method: "POST",
          body: {
            data: encrypt(JSON.stringify(payload)),
          },
        };
      },
      // Optional: cache tags if you later have mutations that invalidate
      // providesTags: ['TodayVisits'],
    }),
    getCustomerSummary: builder.query<any, { userCode: string; from: string; to: string }>({
      query: ({ userCode, from, to }) => ({
        url: `${ApiConstant.CUSTOMER_SUMMARY}`,
        method: "POST",
        body: {
          data: encrypt(JSON.stringify({ userCode, from, to })),
        },
      }),
    }),

  }),
  overrideExisting: false,
});

export const { useGetTodayVisitsQuery, useLazyGetTodayVisitsQuery, useLazyGetCustomerSummaryQuery } = scheduleApi;