// beatPlanApi.ts
import { ApiConstant } from "../apiEndPoints";
import { baseApi } from "../baseApi";
import { encrypt } from "../EncryptionHelper";

// Response shape after decryption
interface TemplateResponse {
  success: boolean;
  downloadUrl: string;
  message: string;
}

interface UploadResponse {
  data: {
    processed: number;
    canProceed: boolean;
    success: number;
    failed: number;
    errors: Array<{ message: string; rowNumber: number }>;
    status: string;
  };
  success: boolean;
  message: string;
}

// ----------------------------------------
// NEW: INTERFACES FOR FETCH APPROVALS
// ----------------------------------------


export interface CustomerAddress {
  country: string;
  city: string;
  pinCode: string;
  addressLine1: string;
  addressLine2: string;
  state: string;
}
export interface Plan {
  planId: number;
  distributorName: string;
  scheduleType: string;     // "VISIT"
  startDate: string;
  endDate: string;
  day: string;              // "TUESDAY", "WEDNESDAY"...
  status: "Pending" | "Approved" | "Rejected";
  pdseName?: string;
  pdseCode?: string;
  customerAddress: CustomerAddress,
  customerCode: string;
  customerName: string;
  customerImage: string;
}

export interface ApprovalGroup {
  plans: Plan[];            // expanded rows (customer data)
  designation: string;      // "N/A" or "ADMIN"      (1)
  hgpdCode: string;         // "N/A"                 (2)
  userRole: string;
  userName: string;        //                        (1)
  hgpdName: string;
  userCode: string;
  pdseName?: string;        // sometimes here instead of userName
  pdseCode?: string;
  uploadedBy: string;
  uploadedDate:string;
  uploadedTime: string;
  reportingPerson: string;
}

export interface FetchApprovalsResponse {
  success: boolean;
  approvals: ApprovalGroup[]; // Shape matches your MOCK_DATA
  message?: string;
}

//   const CONFIG = {
//     URL: "https://hmcl-funapp-sampark-nprod-ci-01t-ayenaxayc7bhbaeg.centralindia-01.azurewebsites.net/api/fetchAdminApproval",
// };

export interface DailyPlanEntry {
  plannedDate: string;
  customerCodes: string[];     // ← array, not single customerCode
}

export interface PdseDetail {
  userCode: string;
  dailyPlans: DailyPlanEntry[];
}

export interface ApprovePlanRequest {
  approverUserCode: string;
  status: "APPROVED" | "REJECTED";
  userDetails: PdseDetail[];     // ← renamed & structure updated
}

export const beatPlanApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // 1. Generate & get signed download URL (returns encrypted JSON)
    generateBeatPlanTemplate: builder.mutation<TemplateResponse, void>({
      query: () => ({
        url: ApiConstant.BEAT_PLAN_DOWNLOAD_CSV,
        method: "POST",
        body: {},
      }),
      transformResponse: (response: any) => {
        // Assuming baseQueryWithReauth already decrypts → response is plain object
        // If not, add manual decrypt here:
        // const decrypted = decrypt(response); // adjust based on your decrypt logic
        // return decrypted as TemplateResponse;
        return response as TemplateResponse;
      },
    }),

    // 2. Upload stays mostly the same (multipart)
    uploadBeatPlan: builder.mutation<UploadResponse, { fileUri: string; fileName: string; type?: string }>({
      query: ({ fileUri, fileName, type = "BEAT_PLAN" }) => {
        const formData = new FormData();

        const fileField = {
          uri: fileUri,
          name: fileName || "beatplan.csv",
          type: "text/csv",
        };

        formData.append("file", fileField as any);
        formData.append("type", type);

        return {
          url: ApiConstant.BEAT_PLAN_UPLOAD,
          method: "POST",
          body: formData,
        };
      },
    }),

    // 3. NEW: Fetch Approvals List for BeatPlanScreen
    fetchApprovals: builder.query({
      query: (payload) => ({
        url: ApiConstant.FETCH_ADMIN_APPROVAL,
        method: "POST",
        body: { data: encrypt(JSON.stringify(payload)) },
      }),
      providesTags: ["BeatPlans"],
    }),

    approveBeatPlans: builder.mutation({
      query: (payload) => ({
        url: ApiConstant.APPROVE_BEAT_PLANS,
        method: "POST",
        body: { data: encrypt(JSON.stringify(payload)) },
      }),
      invalidatesTags: ["BeatPlans"],
    }),

  }),
});

export const {
  useGenerateBeatPlanTemplateMutation,
  useUploadBeatPlanMutation,
  useFetchApprovalsQuery,
  useApproveBeatPlansMutation,
} = beatPlanApi;