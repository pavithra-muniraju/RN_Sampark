import { decryptApiResponse } from "@/services/EncryptionHelper";
import { fetchWithReauth } from "@/services/admin/authFetch.web";
import {
  useGenerateBeatPlanTemplateMutation,
  useUploadBeatPlanMutation,
} from "@/services/admin/beatPlanApi";
import { ApiConstant } from "@/services/apiEndPoints";
import { getUserCode } from "@/services/authStorage.web";
import { showError, showSuccess } from "@/utils/toast";
import Constants from "expo-constants";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import { useRouter } from "expo-router";
import Papa from "papaparse";
import { useState } from "react";
import { Platform } from "react-native";

const { API_BASE_URL } = Constants.expoConfig?.extra ?? {};

interface PlanRow {
  user_br_id: string;
  plan_start_date: string;
  plan_end_date: string;
  route_id: string;
  customer_br_id: string;
  customer_external_id: string;
  plan_onlyon_date: string;
  days: number | string;
  week_no: number | string;
  frequency: string;
  remarks: string;
}

export interface UploadError {
  rowNumber: number;
  columnNumber?: number;
  message: string;
}

export function useBeatPlanUpload() {
  const router = useRouter();

  const [generateTemplate] = useGenerateBeatPlanTemplateMutation();
  const [uploadBeatPlan] = useUploadBeatPlanMutation();

  const [uploadState, setUploadState] = useState<
    "idle" | "picking" | "ready" | "uploading"
  >("idle");

  const [fileName, setFileName] = useState<string | null>(null);
  const [fileUri, setFileUri] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<PlanRow[]>([]);
  const [uploadErrors, setUploadErrors] = useState<UploadError[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);

  const [uploadSummary, setUploadSummary] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // TEMPLATE DOWNLOAD (unchanged)
  const handleDownloadTemplate = async () => {
    try {
      setIsGenerating(true);
      const response = await generateTemplate().unwrap();

      if (!response.success || !response.downloadUrl) {
        setIsGenerating(false);
        throw new Error(response.message);
      }

      const url = response.downloadUrl;

      if (Platform.OS === "web") {
        const link = document.createElement("a");
        link.href = url;
        link.download = "beatplan_template.csv";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const uri = `${FileSystem.cacheDirectory}beatplan_template.csv`;
        await FileSystem.downloadAsync(url, uri);
      }
    } catch (err: any) {
      showError({ message: err.message || "An error occurred during template download" });
    } finally {
      setIsGenerating(false);
    }
  };

  // PICK FILE (unchanged)
  const pickCSVFile = async () => {
    setUploadState("picking");

    const result = await DocumentPicker.getDocumentAsync({
      type: "text/csv",
      copyToCacheDirectory: true,
    });

    if (!result.assets?.[0]) {
      setUploadState("idle");
      return;
    }

    const file = result.assets[0];

    setFileName(file.name);
    setFileUri(file.uri);

    const text = await fetch(file.uri).then((r) => r.text());

    Papa.parse<PlanRow>(text, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        const rows = res.data;

        if (!rows || rows.length === 0) {
          showError({ message: "CSV file is empty. Please upload a valid file." });
          resetUpload();
          return;
        }

        const validationErrors = validateRows(rows);

        setParsedData(rows);
        setUploadErrors(validationErrors);

        setUploadSummary({
          processed: rows.length,
          success: rows.length - validationErrors.length,
          failed: validationErrors.length,
        });

        setUploadState("ready");

        if (validationErrors.length > 0) {
          setShowReviewModal(true);
        }
      },
    });
  };

  // SUBMIT API – only this part changed (web branch uses fetchWithReauth)
  const submitForApproval = async () => {
    if (uploadErrors.length > 0) {
      showError({ message: "Please fix validation errors before uploading" });
      setShowReviewModal(true);
      return;
    }
    if (!fileUri || !fileName) return;

    try {
      setUploadState("uploading");

      let response;

      if (Platform.OS === "web") {
        const blob = await (await fetch(fileUri)).blob();
        const file = new File([blob], fileName);
        const userCode = await getUserCode() ?? '';

        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", "BEAT_PLAN");
        formData.append("userCode", userCode);

        const rawResponse = await fetchWithReauth(
          API_BASE_URL + ApiConstant.BEAT_PLAN_UPLOAD,
          {
            method: "POST",
            body: formData,
          }
        );

        console.log("Raw API Response status:", rawResponse.status);

        if (!rawResponse.ok) {
          const errorText = await rawResponse.text();
          console.error("Upload error response:", errorText);
          let errorData;
          try {
            errorData = decryptApiResponse(errorText);
          } catch {}
          throw new Error(
            errorData?.message ||
              `Upload failed with status ${rawResponse.status}`
          );
        }

        const text = await rawResponse.text();
        response = decryptApiResponse(text);
      } else {
        response = await uploadBeatPlan({
          fileUri,
          fileName,
        }).unwrap();
      }

      console.log("API Response:=======", response);

      if (!response?.success) {
        showError({ message: response?.message || "Upload failed" });
        setUploadState("ready");
        return;
      }

      const {
        processed = 0,
        success = 0,
        failed = 0,
        errors = [],
      } = response.data || {};

      setUploadSummary({ processed, success, failed });
      setUploadErrors(errors);

      const errorCount = errors.length;

      if (errorCount === 0) {
        showSuccess({
          message: response.message ?? "Beat Plan uploaded successfully",
        });
        setUploadState("idle");
        router.push("/workzones/beat-plan");
      } else {
        setShowReviewModal(true);
        setUploadState("ready");

        showError({
          message: `${errorCount} validation error${
            errorCount > 1 ? "s" : ""
          } found. Please review and fix them before re-uploading.`,
        });
      }
    } catch (err: any) {
      showError({ message: err.message || "An error occurred during upload" });
      setUploadState("ready");
    }
  };

  const validateRows = (rows: PlanRow[]) => {
    const errors: UploadError[] = [];

    rows.forEach((row, index) => {
      const rowNumber = index + 1;

      if (!row.user_br_id) {
        errors.push({
          rowNumber,
          columnNumber: 1,
          message: "user_br_id required",
        });
      }

      if (!row.customer_external_id) {
        errors.push({
          rowNumber,
          columnNumber: 4,
          message: "customer_external_id required",
        });
      }

      if (!row.days) {
        errors.push({
          rowNumber,
          columnNumber: 6,
          message: "days required",
        });
      }
    });

    return errors;
  };

  const resetUpload = () => {
    setUploadState("idle");
    setFileName(null);
    setFileUri(null);
    setParsedData([]);
    setUploadErrors([]);
    setUploadSummary(null);
    setShowReviewModal(false);
  };

  const closeReviewModal = () => setShowReviewModal(false);

  return {
    uploadState,
    fileName,
    parsedData,
    uploadErrors,
    uploadSummary,
    showReviewModal,
    setShowReviewModal,
    isGenerating,
    handleDownloadTemplate,
    pickCSVFile,
    submitForApproval,
    resetUpload,
    closeReviewModal,
  };
}