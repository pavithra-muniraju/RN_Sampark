// src/services/onboardingApi.ts
import { ApiConstant } from "./apiEndPoints";
import { baseApi } from "./baseApi";
import { encrypt } from "./EncryptionHelper";

// Define the inner payload structure for Step 1
export interface OnboardingBasicPayload {
  customerId: null | number;
  step: "BASIC_INFO";
  basicInfo: {
    subType: string;
    customerName: string;
    mobileNumber: string;
    email: string;
    customerPhotoUrl: string;
    address: {
      building: string;
      locality: string;
      taluka: string;
      city: string;
      district: string;
      state: string;
      pincode: string;
      latitude: number | null;
      longitude: number | null;
    };
    assignment: {
      routeCode: string;
      pdseCode: string | number | null;
      pdsmCode: number;
    };
  };
}
export interface OnboardingDraftRequest {
  payload: OnboardingBasicPayload;
  customerImage?: {
    uri: string;
    name: string;
    type: string;
  };
  contactImage?: {
    uri: string;
    name: string;
    type: string;
  };
}

// Response type (adjust based on real response)
export interface OnboardingDraftResponse {
  success: boolean;
  message?: string;
  customerId?: number;     // probably returns new customerId after step 1
  draftId?: string | number;
  [key: string]: any;
}

const onboardingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    saveOnboardingDraft: builder.mutation<
      OnboardingDraftResponse,
      OnboardingDraftRequest
    >({
      query: ({ payload, customerImage, contactImage }) => {
        const encryptedData = encrypt(JSON.stringify(payload));

        const formData = new FormData();

        // 1. encrypted payload (UNCHANGED)
        formData.append("data", encryptedData);

        // 2. optional image 1
        if (customerImage?.uri) {
          formData.append("customer_image", {
            uri: customerImage.uri,
            name: customerImage.name || "customer.jpg",
            type: customerImage.type || "image/jpeg",
          } as any);
        }

        // 3. optional image 2
        if (contactImage?.uri) {
          formData.append("customer_contact_image", {
            uri: contactImage.uri,
            name: contactImage.name || "contact.jpg",
            type: contactImage.type || "image/jpeg",
          } as any);
        }

        return {
          url: ApiConstant.ONBOARDING_DRAFT,
          method: "POST",
          body: formData,
        };
      }
    }),
  }),
  overrideExisting: false,
});

export const { useSaveOnboardingDraftMutation } = onboardingApi;