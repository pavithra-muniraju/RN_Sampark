import { useSaveAttendanceMutation } from "@/services/attendance.api";
import { getPdseCodeSync, saveUserAttendance } from "@/services/authStorage";

export const useAttendance = () => {
  const [saveAttendance, saveAttendanceState] =
    useSaveAttendanceMutation();

    interface Payload {
      pdseCode: string;
      attendanceType: 'DUTY_IN' | 'DUTY_OUT'
    }

  const markAttendance = async ({
    onSuccess,
    onError,
  }: {
    onSuccess?: (message: string) => void;
    onError?: (message: string) => void;
  }) => {
    try {
      const pdseCode = getPdseCodeSync();
      if (!pdseCode) {
        throw new Error('PDSE code not found');
      }
      const payload: Payload = { pdseCode: pdseCode ?? '', attendanceType: "DUTY_IN" };
      const res = await saveAttendance(payload).unwrap();

      if (res?.success) {
        await saveUserAttendance(JSON.stringify(res.success));
        onSuccess?.(res?.message);
      } else {
        throw new Error(res?.message);
      }
    } catch (error: any) {
      onError?.(
        error?.data?.message ||
        error?.message ||
        'Something went wrong'
      );
    }
  };

  return {
    markAttendance,
    attendanceLoading: saveAttendanceState.isLoading,
  };
};
