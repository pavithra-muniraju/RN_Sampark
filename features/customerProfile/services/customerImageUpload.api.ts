import { ApiConstant } from "@/services/apiEndPoints";
import { baseApi } from "@/services/baseApi";
import { encrypt } from "@/services/EncryptionHelper";


export const customerImageApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    uploadCustomerImage: builder.mutation({
      query: ({ imageUri, customerCode, latitude, longitude }) => {
        const formData = new FormData();

        // Add the image file
        formData.append("image_file", {
          uri: imageUri,
          type: "image/jpeg",           // you can make this dynamic later if needed
          name: "customer_image.jpg",
        } as any);

        // Prepare the data payload (matching your curl)
        const dataPayload = {
          customer_code: customerCode,
          // customer_code: '500031-01-RC-85',
          lattitude: latitude?.toString() || "",     // backend expects "lattitude" (double t)
          longitude: longitude?.toString() || "",
        };

        // Encrypt exactly like your other APIs
        formData.append("data", encrypt(JSON.stringify(dataPayload)));

        return {
          url: ApiConstant.CUSTOMER_ONBOARDING_IMAGE || "/api/customerOnboardingImage",
          method: "POST",
          body: formData,
          formData: true,                    // Important for multipart/form-data
        };
      },
    }),
  }),
});

export const { useUploadCustomerImageMutation } = customerImageApi;