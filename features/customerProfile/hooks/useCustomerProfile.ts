import { updateCustomerImage } from "@/db/customersRepo";
import { showError, showSuccess } from "@/utils/toast";
import * as Location from 'expo-location'; // ← Add this import
import { useUploadCustomerImageMutation } from "../services/customerImageUpload.api";

export const useCustomerProfile = () => {
  const [uploadCustomerImage, { isLoading }] = useUploadCustomerImageMutation();


  const uploadCapturedImage = async (imageUri: string, customerCode: string) => {
    if (!imageUri) {
      showError({ message: "No image selected" });
      return false;
    }

    if (!customerCode) {
      showError({ message: "Customer code is required" });
      return false;
    }

    try {
      // ✅ Get current location
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        showError({
          message: "Location permission is required to upload image",
          position: "top"
        });
        return false;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = location.coords;

      if (!latitude || !longitude) {
        showError({ message: "Unable to get current location" });
        return false;
      }

      const payload = {
        imageUri,
        customerCode,
        latitude: latitude.toString(),
        longitude: longitude.toString(),
      };
      console.log("payload :>> ", payload);
      const response = await uploadCustomerImage(payload).unwrap();

      if (response?.status === "success") {
        // Extract updated path from response if available, fallback to local imageUri
        const newImagePath = response?.data?.retailerImagePath || response?.retailerImagePath || imageUri;

        // Update local DB
        updateCustomerImage(customerCode, newImagePath);

        showSuccess({ message: "Image uploaded successfully!" });
        return true;
      } else {
        showError({
          message: response?.message || "Failed to upload image",
        });
        return false;
      }
    } catch (error: any) {
      console.error("Image upload error:", error);

      // Handle location-specific errors nicely
      if (error?.message?.includes("Location") || error?.code === 'ERR_LOCATION_SERVICES_DISABLED') {
        showError({
          title: "Location Error",
          message: "Please enable location services and try again.",
        });
      } else {
        showError({
          title: "Upload Failed",
          message: error?.data?.message || error?.message || "Something went wrong while uploading image",
        });
      }
      return false;
    }
  };

  return {
    uploadCapturedImage,
    isUploading: isLoading,
  };
};