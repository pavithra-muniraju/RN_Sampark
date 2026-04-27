import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

/* ================= TYPES ================= */

export interface CampaignStats {
  customersTargeted: number;
  submittedBy: number;
  totalSubmissions: number;
}

export interface CustomerData {
  customerCode: string;
  customerName?: string;
  reportedOn: string;
  reportId: string;
}

export interface CampaignData {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  status: string;
  customerData: CustomerData[];
  stats: CampaignStats;
}

export interface FetchSubmittedDetailPayload {
  userCode: string;
  customerCode: string;
  workflowId: number;
}

export interface SaveSubmissionField {
  fieldId: number;
  selectedOptionIds?: number[];
  responseText?: string;
}

export interface SaveSubmissionSection {
  sectionId: number;
  fields: SaveSubmissionField[];
}

export interface SaveOrUpdateSubmissionPayload {
  workflowId: number;
  userCode: string;
  customerCode: string;
  latitude: number;
  longitude: number;
  sections: SaveSubmissionSection[];
}

/* ================= API ================= */

const AZURE_BASE = "https://hmcl-funapp-sampark-nprod-ci-01t-ayenaxayc7bhbaeg.centralindia-01.azurewebsites.net";

export const campaignsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({

    fetchSubmissionData: builder.mutation<CampaignData[], { userCode: string; source: string }>({
      query: (payload) => ({
        url: `${AZURE_BASE}${ApiConstant.FETCH_SUBMISSION_DATA}`,
        method: "POST",
        body: { data: encrypt(JSON.stringify(payload)) },
      }),
    }),

    fetchSubmittedDetail: builder.mutation<any, FetchSubmittedDetailPayload>({
      query: (payload) => ({
        url: `${AZURE_BASE}${ApiConstant.FETCH_SUBMITTED_DETAIL}`,
        method: "POST",
        body: { data: encrypt(JSON.stringify(payload)) },
      }),
    }),

    saveOrUpdateSubmission: builder.mutation<any, SaveOrUpdateSubmissionPayload>({
      query: (payload) => ({
        url: `${AZURE_BASE}${ApiConstant.SAVE_OR_UPDATE_SUBMISSION}`,
        method: "POST",
        body: { data: encrypt(JSON.stringify(payload)) },
      }),
      transformResponse: (response: any) => {
        if (typeof response === "string") return { success: true, message: response };
        return response;
      },
    }),

  }),
});

export const {
  useFetchSubmissionDataMutation,
  useFetchSubmittedDetailMutation,
  useSaveOrUpdateSubmissionMutation,
} = campaignsApi;
