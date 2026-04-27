import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, StatusBar, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import appTheme from "@/constants/theme";
import { getCustomerByCode } from "@/db/customersRepo";

import { useApprovePlansMutation } from "@/services/approvePlans";
import { getPdseCode } from "@/services/authStorage.native";
import { showSuccess } from "@/utils/toast";
import CreateScheduleHeader from "../createSchedule/components/CreateScheduleHeader";
import ApproveScheduleBottomSheet from "./components/ApproveScheduleBottomSheet";
import BottomActions from "./components/ButtonActions";
import RejectScheduleBottomSheet from "./components/RejectScheduleBottomSheet";
import ScheduleBottomSheet from "./components/ScheduleBottomSheet";
import ScheduleCalendarCard from "./components/ScheduleCalendarCard";
import SenderInfoBar from "./components/SectionInfoBar";

type Params = {
  month?: string | string[];
  empCode?: string | string[];
  approvals?: string | string[];
  teamName: string;
};

type ApprovalCustomer = {
  customerCodes?: {
    customerCode: string;
    status?: string;
  }[];
  dateStatus?: string;
  remarks?: string | null;
};

type EmployeeApprovals = Record<
  string,
  ApprovalCustomer | ApprovalCustomer[] | string[]
>;

const MONTH_MAP: Record<string, number> = {
  January: 1,
  February: 2,
  March: 3,
  April: 4,
  May: 5,
  June: 6,
  July: 7,
  August: 8,
  September: 9,
  October: 10,
  November: 11,
  December: 12,
};

type Customer = {
  id: string;
  name: string;
  customerCode: string;
  category: string;
};

export default function ScheduleApprovalActionsScreen() {

  const [expanded, setExpanded] = useState(false);
  const [selectedDayCustomers, setSelectedDayCustomers] = useState<string[]>([]);
  const [allCustomers, setAllCustomers] = useState<Customer[]>([]);
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [selectedCustomerCodes, setSelectedCustomerCodes] = useState<string[]>([]);
  const [isCustomerSelectionChanged, setIsCustomerSelectionChanged] = useState(false);
  const [approveVisible, setApproveVisible] = useState(false);
  const [rejectVisible, setRejectVisible] = useState(false);

  const [approvePlans] = useApprovePlansMutation();
  const { month, empCode, approvals, teamName, lastDate, role } = useLocalSearchParams<Params>();

  const monthStr = Array.isArray(month) ? month[0] : month;
  const approvalsStr = Array.isArray(approvals) ? approvals[0] : approvals;

  const employeeApprovals: EmployeeApprovals = useMemo(() => {
    return approvalsStr ? JSON.parse(approvalsStr) : {};
  }, [approvalsStr]);

  console.log('EMP APPR--', JSON.stringify(employeeApprovals, null, 2))

  const monthNumber = monthStr ? MONTH_MAP[monthStr] : undefined;

  /**
   * Calendar scheduled dates
   */
  const { scheduledDates, dateStatusMap } = useMemo(() => {
    const dates: number[] = [];
    const statusMap: Record<number, string> = {};

    Object.entries(employeeApprovals).forEach(([key, value]) => {

      const day = parseInt(key.replace(/[^\d]/g, ""), 10);
      if (!isNaN(day)) {
        dates.push(day);

        if (typeof value === "object" && value !== null && "dateStatus" in value) {
          statusMap[day] = value.dateStatus || "pending";
        }
      }

    });

    return {
      scheduledDates: dates,
      dateStatusMap: statusMap
    };

  }, [employeeApprovals]);

  /**
   * Build all customers from local DB
   */
  const buildCustomersFromLocal = useCallback(() => {
    if (!employeeApprovals || Object.keys(employeeApprovals).length === 0) {
      setAllCustomers([]);
      return;
    }

    const customerCodes = [
      ...new Set(
        Object.values(employeeApprovals)
          .flatMap((item: any) => {
            if (Array.isArray(item?.customerCodes)) {
              return item.customerCodes.map((c: any) => c.customerCode);
            }
            return [];
          })
          .filter(Boolean)
      ),
    ];

    const mapped = customerCodes.map((code: string) => {

      const local = getCustomerByCode(code);

      return {
        id: code,
        name: local?.name || "Unknown",
        customerCode: code,
        category: local?.subType || "Unknown",
      };

    });

    setAllCustomers(mapped);

  }, [employeeApprovals]);

  useEffect(() => {
    buildCustomersFromLocal();
  }, [buildCustomersFromLocal]);

  /**
   * Handle calendar date click
   */
  const handleDateEdit = (day: number) => {

    // If same date clicked → unselect
    if (activeDay === day) {
      setActiveDay(null);
      setSelectedDayCustomers([]);
      setSelectedCustomerCodes([]);
      setIsCustomerSelectionChanged(false); // add this
      return;
    }

    const key = `${String(day).padStart(2, "0")}${monthStr}`;
    const customerData = employeeApprovals[key];

    let codes: string[] = [];

    if (Array.isArray(customerData)) {
      codes = customerData.flatMap((item: any) =>
        item?.customerCodes?.map((c: any) => c.customerCode) || []
      );
    }
    else if (
      typeof customerData === "object" &&
      customerData !== null &&
      "customerCodes" in customerData &&
      customerData.customerCodes
    ) {
      console.log('customerData--', customerData);

      codes =
        customerData?.customerCodes?.map((c: any) => c.customerCode) || [];
      // customerData?.customerCodes?.map((c: any) => c.customerCode && c.status === 'pending') || [];
    }

    setSelectedDayCustomers(codes);
    setActiveDay(day);
    setIsCustomerSelectionChanged(false);
  };
  /**
   * Filter customers for selected date
   * 
   * 
   */


  const customerStatusMap = useMemo(() => {
    if (!activeDay) return {};

    const key = `${String(activeDay).padStart(2, "0")}${monthStr}`;
    const dayData: any = employeeApprovals[key];

    if (!dayData?.customerCodes) return {};

    const map: Record<string, string> = {};

    dayData.customerCodes.forEach((c: any) => {
      map[c.customerCode] = c.status;
    });

    return map;
  }, [activeDay, employeeApprovals]);


  const globalCustomerStatusMap = useMemo(() => {

    const map: Record<string, string> = {};

    Object.values(employeeApprovals).forEach((day: any) => {

      if (!day?.customerCodes) return;

      day.customerCodes.forEach((c: any) => {
        map[c.customerCode] = c.status || "pending";
      });

    });

    return map;

  }, [employeeApprovals]);


  const filteredCustomers = useMemo(() => {

    // CASE 1 — no date selected
    if (!activeDay) {
      return allCustomers.map(c => ({
        ...c,
        status: globalCustomerStatusMap?.[c.customerCode] || "pending"
      }));
    }

    // CASE 2 — date selected
    return selectedDayCustomers.map(code => {

      const local = allCustomers.find(c => c.customerCode === code);

      return {
        ...(local || {
          id: code,
          name: "Unknown",
          customerCode: code,
          category: "Unknown"
        }),
        status: customerStatusMap?.[code] || "pending"
      };

    });

  }, [
    activeDay,
    allCustomers,
    selectedDayCustomers,
    customerStatusMap,
    globalCustomerStatusMap
  ]);



  // create payload for approve paln

  const buildPayload = async (
    status: "APPROVED" | "REJECTED",
    remarks?: string
  ) => {
    const approverUserCode = await getPdseCode();

    const dailyPlans: any[] = [];

    Object.entries(employeeApprovals).forEach(([key, value]: any) => {

      const day = parseInt(key.replace(/[^\d]/g, ""), 10);

      // ⭐ CASE 1 — specific date selected
      if (activeDay !== null && day !== activeDay) return;

      const plannedDate =
        `${String(day).padStart(2, "0")}/${String(monthNumber).padStart(2, "0")}/2026`;

      let codes: string[] =
        value?.customerCodes?.map((c: any) => c.customerCode) || [];


      // ⭐ CASE 2 — filter selected customers only if user changed selection
      if (isCustomerSelectionChanged) {
        codes = codes.filter(c => selectedCustomerCodes.includes(c));
      }

      if (codes.length === 0) return;

      dailyPlans.push({
        plannedDate,
        customerCodes: codes,
      });

    });



    return {
      approverUserCode,
      status,
      remarks: status === "REJECTED" ? remarks || "" : undefined,
      userDetails: [
        {
          userCode: empCode,
          dailyPlans,
        },
      ],
    };
  };
  const approvalAction = async (payload: any) => {
    console.log('PAYLOAD--',JSON.stringify(payload, null, 2));
    
    try {
      const res = await approvePlans(payload).unwrap();
      console.log('APP RES-->',res);
      
      if (res?.success) {
        setApproveVisible(false);
        setRejectVisible(false);

        showSuccess({
          title: payload.status,
          message:
            payload.status === "APPROVED"
              ? "Approval Successful"
              : "Schedule Rejected",
          position: "top",
        });

        router.back();
      }
    } catch (e) {
      console.log("Approval fetch error", e);
    }
  }

  const disableActions = isCustomerSelectionChanged && selectedCustomerCodes.length === 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <CreateScheduleHeader title="Schedule Request" />
      <SenderInfoBar
        name={teamName}
        role={role}
        date={lastDate}
      />

      {!expanded && (
        <ScheduleCalendarCard
          month={monthNumber}
          scheduledDates={scheduledDates}
          dateStatusMap={dateStatusMap}
          selectedDates={activeDay ? [activeDay] : []}
          onDateEdit={handleDateEdit}

        />
      )}

      {activeDay && <View style={styles.sheetWrapper}>
        <ScheduleBottomSheet
          expanded={expanded}
          onExpand={() => setExpanded(prev => !prev)}
          customers={filteredCustomers}
          activeDay={activeDay}
          month={monthStr}
          // onSelectionChange={setSelectedCustomerCodes}
          onSelectionChange={(codes: string[]) => {
            console.log('OCDES--', codes);

            setSelectedCustomerCodes(codes);
            setIsCustomerSelectionChanged(true);
          }}
          customerStatusMap={customerStatusMap}

        />
      </View>}
      {selectedCustomerCodes.length > 0 &&
        <BottomActions
          onApprove={() => !disableActions ? setApproveVisible(true) : Alert.alert('Please select customers')}
          onReject={() => !disableActions ? setRejectVisible(true) : Alert.alert('Please select customers')}
        />
      }
      <ApproveScheduleBottomSheet
        visible={approveVisible}
        onCancel={() => setApproveVisible(false)}
        onApprove={async () => {
          const payload = await buildPayload("APPROVED");
          approvalAction(payload);
        }}
      />

      <RejectScheduleBottomSheet
        visible={rejectVisible}
        onCancel={() => setRejectVisible(false)}
        onReject={async (reason: string) => {
          const payload = await buildPayload("REJECTED", reason);
          approvalAction(payload);
          setRejectVisible(false);
        }}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },
  sheetWrapper: {
    flex: 1,
    justifyContent: "flex-end", // ✅ ensures bottom alignment
  },
});