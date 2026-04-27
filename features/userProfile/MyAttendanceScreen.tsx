import { getPdseCode } from "@/services/authStorage.native";
import { useFetchAttendanceMutation } from "@/services/fetchAttendance.api";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ActivityHeader from "./components/ActivityHeader";
import DailyStatusCard from "./components/DailyStatusCard";
import StatsCard from "./components/StatsCard";



interface MyAttendanceScreenProps {
  targetUserCode?: string;
}

export default function MyAttendanceScreen({ targetUserCode }: MyAttendanceScreenProps = {}) {
  const isEmbedded = Boolean(targetUserCode);
  const [isCheckedIn, setIsCheckedIn] = useState(true);
  const [showCalendar, setShowCalendar] = useState(true);
  const [attendanceData, setAttendanceData] = useState<any>(null);


  const [fetchAttendance, { isLoading: isFetchingSelf }] = useFetchAttendanceMutation();

  const today = new Date();

  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());

  const fetchMyAttendance = async () => {
    try {
      const userCode = targetUserCode ?? await getPdseCode();

      const payload = {
        userCode,
        year: selectedYear,
        month: selectedMonth + 1,
      };

      const res = await fetchAttendance(payload).unwrap();

      const userAttendance = res?.data?.[userCode];

      console.log("USER ATTENDANCE ✅", JSON.stringify(res, null, 2));

      setAttendanceData(userAttendance);

    } catch (e) {
      console.log("ATTENDANCE ERROR ❌", e);
    }
  };

  // ✅ CALL API ON SCREEN LOAD
  useEffect(() => {
    fetchMyAttendance();
  }, [selectedMonth, selectedYear]);


  const getFormattedCalendarData = (
    attendance: any,
    selectedMonth: number,
    selectedYear: number
  ) => {
    if (!attendance) {
      return {
        approvedDates: [],
        rejectedDates: [],
        dateStatusMap: {},
        attendanceDetailsMap: {},
      };
    }

    const approvedDates: number[] = [];
    const rejectedDates: number[] = [];
    const dateStatusMap: Record<number, string> = {};
    const attendanceDetailsMap: Record<number, any> = {};

    // 🔥 NORMALIZE DATE (avoid timezone bugs)
    const normalizeDate = (date: Date) => {
      date.setHours(0, 0, 0, 0);
      return date;
    };

    const today = normalizeDate(new Date());

    // 🔥 FUTURE MONTH CHECK
    const isFutureMonth =
      selectedYear > today.getFullYear() ||
      (selectedYear === today.getFullYear() &&
        selectedMonth > today.getMonth());

    const isCurrentMonth =
      selectedMonth === today.getMonth() &&
      selectedYear === today.getFullYear();

    // 🔥 STEP 1: CHECK IF MONTH HAS ANY DATA
    const hasMatchingData =
      attendance.presentDates?.some((item: any) => {
        const key =
          typeof item === "string"
            ? item
            : Object.keys(item || {})[0];

        if (!key) return false;

        const d = new Date(key);
        return (
          d.getMonth() === selectedMonth &&
          d.getFullYear() === selectedYear
        );
      }) ||
      attendance.absentDates?.some((dateStr: string) => {
        const d = new Date(dateStr);
        return (
          d.getMonth() === selectedMonth &&
          d.getFullYear() === selectedYear
        );
      });

    // 🔥 NO DATA FOR THIS MONTH → RETURN EMPTY
    if (!hasMatchingData) {
      return {
        approvedDates: [],
        rejectedDates: [],
        dateStatusMap: {},
        attendanceDetailsMap: {},
      };
    }

    // ✅ PRESENT
    attendance.presentDates?.forEach((item: any) => {
      let dateStr: string | null = null;
      let data: any = {};

      if (typeof item === "string") {
        dateStr = item;
      } else if (typeof item === "object" && item !== null) {
        dateStr = Object.keys(item)[0];
        data = item[dateStr]; // 👈 dutyIn/out
      }

      if (!dateStr) return;

      const date = normalizeDate(new Date(dateStr));

      if (
        date.getMonth() !== selectedMonth ||
        date.getFullYear() !== selectedYear
      ) return;

      // 🔥 filter future ONLY for current month
      if (isFutureMonth) return;

      if (isCurrentMonth && date > today) return;

      const day = date.getDate();

      approvedDates.push(day);
      dateStatusMap[day] = "approved";
      attendanceDetailsMap[day] = data;
    });

    // ✅ ABSENT
    attendance.absentDates?.forEach((dateStr: string) => {
      const date = normalizeDate(new Date(dateStr));

      if (
        date.getMonth() !== selectedMonth ||
        date.getFullYear() !== selectedYear
      ) return;

      // 🔥 filter future ONLY for current month
      if (isFutureMonth) return;

      if (isCurrentMonth && date > today) return;

      const day = date.getDate();

      rejectedDates.push(day);
      dateStatusMap[day] = "rejected";
    });

    return {
      approvedDates,
      rejectedDates,
      dateStatusMap,
      attendanceDetailsMap,
    };
  };
  const {
    approvedDates,
    rejectedDates,
    dateStatusMap,
    attendanceDetailsMap,
  } = getFormattedCalendarData(attendanceData, selectedMonth, selectedYear);

  const Root = isEmbedded ? View : SafeAreaView;

  return (
    <Root style={styles.container}>
      {!isEmbedded && <ActivityHeader title="Attendance" />}

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* STATUS */}
        {/* <StatusBanner
          isCheckedIn={isCheckedIn}
          onToggle={() => setIsCheckedIn(!isCheckedIn)}
        /> */}

        {/* STATS */}
        <View style={styles.statsRow}>
          <View style={{ flex: 0.5 }}>
            <StatsCard
              title="Days attended"
              value={`${attendanceData?.totalPresentDaysInMonth || 0}/${attendanceData?.totalDaysInMonth || 0}`}
              icon="calendar"
            />
          </View>

          {/* <StatsCard
            title="Leaves taken(Nov'25)"
            value="24 %" // or "0" or "N/A"
            icon="pie-chart"
          /> */}
          <></>
        </View>

        {/* DAILY STATUS */}
        <DailyStatusCard
          month={selectedMonth}
          year={selectedYear}
          onMonthChange={setSelectedMonth}
          onYearChange={setSelectedYear}
          approvedDates={approvedDates}
          rejectedDates={rejectedDates}
          dateStatusMap={dateStatusMap}
          attendanceDetailsMap={attendanceDetailsMap} // ✅ ADD THIS
        />

      </ScrollView>
    </Root>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6F8",
    paddingHorizontal: 16,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,

    marginTop: 12,
  },
});