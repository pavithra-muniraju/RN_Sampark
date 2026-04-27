import { useState, useMemo } from "react";
import {
  ApprovalGroup,
  ApprovePlanRequest,
  useApproveBeatPlansMutation,
  useFetchApprovalsQuery,
} from "@/services/admin/beatPlanApi";
import { showSuccess } from "@/utils/toast";

export const useBeatPlan = () => {
  // Sorting state
  const [sortOrder, setSortOrder] = useState<"recent" | "oldest">("recent");

  // Fetch approvals (RTK Query handles API call automatically)
  const { data, isLoading, isError, refetch } = useFetchApprovalsQuery({ role: "Admin" });

  // Mutation for approve / reject
  const [approvePlans, { isLoading: isApproving }] = useApproveBeatPlansMutation();

  // Extract and Sort approvals safely
  const sortedApprovals = useMemo(() => {
    const rawApprovals: ApprovalGroup[] = data?.approvals ?? [];

    return [...rawApprovals].sort((a, b) => {
      // Safely format dates (React Native/iOS handles spaces better than hyphens)
      const dateStrA = (a.uploadedDate || "").replace(/-/g, " ");
      const timeStrA = a.uploadedTime || "00:00"; // Fallback until backend adds it
      const dateTimeA = new Date(`${dateStrA} ${timeStrA}`).getTime();

      const dateStrB = (b.uploadedDate || "").replace(/-/g, " ");
      const timeStrB = b.uploadedTime || "00:00"; // Fallback until backend adds it
      const dateTimeB = new Date(`${dateStrB} ${timeStrB}`).getTime();

      // Fallback to 0 if date parsing fails so it doesn't crash the sort
      const timeA = isNaN(dateTimeA) ? 0 : dateTimeA;
      const timeB = isNaN(dateTimeB) ? 0 : dateTimeB;

      // Sort logic based on dropdown selection
      return sortOrder === "recent" ? timeB - timeA : timeA - timeB;
    });
  }, [data?.approvals, sortOrder]);

  // Approve / Reject handler
  const submitApprovalDecision = async (
    actionType: "approve" | "reject",
    payload: ApprovePlanRequest
  ): Promise<boolean> => {
    const statusToSend = actionType === "approve" ? "APPROVED" : "REJECTED";

    const finalPayload = {
      ...payload,
      status: statusToSend,
    };

    try {
      const result = await approvePlans(finalPayload).unwrap();
      console.log("------", result);
      
      if (result.success) {
        showSuccess({ message: result.message ?? `Plan ${statusToSend.toLowerCase()} successfully!` });
        refetch();
      }

      return true;
    } catch (error) {
      console.error("Approval/Reject failed:", error);
      alert("Failed to process request. Please try again.");
      return false;
    }
  };

  return {
    approvals: sortedApprovals, // Now returning the sorted list!
    sortOrder,
    setSortOrder,
    isLoading,
    isError,
    refetch,
    submitApprovalDecision,
    isApproving,
  };
};