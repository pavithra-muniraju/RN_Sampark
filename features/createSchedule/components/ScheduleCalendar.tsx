
import appTheme from "@/constants/theme";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  month: number;
  year: number;
  selectedDates: number[];
  scheduledDates: number[];
  savedDates?: number[];
  dateStatusMap: Record<number, string>;
  onSelectDate: (day: number) => void;
  onSelectWeekday: (weekday: number) => void;
  selectedWeekdays: number[];
  onMonthChange?: (month: number, year: number) => void;
  attendanceMode?: boolean;
}

const weekDays = ["S", "M", "T", "W", "T", "F", "S"];

const ScheduleCalendar = ({
  month,
  selectedWeekdays,
  year,
  selectedDates,
  scheduledDates,
  savedDates = [],
  dateStatusMap,
  onSelectDate,
  onSelectWeekday,
  onMonthChange,
  attendanceMode = false,
}: Props) => {

  const [internalMonth, setInternalMonth] = React.useState(month);
  const [internalYear, setInternalYear] = React.useState(year);

  const currentMonth = onMonthChange ? month : internalMonth;
  const currentYear = onMonthChange ? year : internalYear;


  const todayObj = new Date();
  const todayDate = todayObj.getDate();
  const todayMonth = todayObj.getMonth();
  const todayYear = todayObj.getFullYear();

  const isPastDate = (day: number) => {
    const d = new Date(currentYear, currentMonth, day);
    const today = new Date(todayYear, todayMonth, todayDate);
    return d < today;
  };

  const isTodayDate = (day: number) =>
    day === todayDate &&
    currentMonth === todayMonth &&
    currentYear === todayYear;

  const firstDay = new Date(currentYear, currentMonth, 1).getDay();
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  const dates: (number | null)[] = [];

  for (let i = 0; i < firstDay; i++) {
    dates.push(null);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    dates.push(d);
  }

  const selectedSet = new Set(selectedDates);
  const scheduledSet = new Set(scheduledDates);
  const savedSet = new Set(savedDates);

  // For weekday column: check if ALL dates in that weekday column are past
  const isWeekdayAllPast = (weekday: number) => {
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(currentYear, currentMonth, d);
      if (date.getDay() === weekday && !isPastDate(d)) return false;
    }
    return true;
  };

  const changeMonth = (direction: "prev" | "next") => {
    let newMonth = currentMonth;
    let newYear = currentYear;

    if (direction === "prev") {
      if (newMonth === 0) {
        newMonth = 11;
        newYear -= 1;
      } else {
        newMonth -= 1;
      }
    } else if (newMonth === 11) {
        newMonth = 0;
        newYear += 1;
      } else {
        newMonth += 1;
      }

    if (onMonthChange) {
      onMonthChange(newMonth, newYear); // controlled mode
    } else {
      setInternalMonth(newMonth); // uncontrolled mode
      setInternalYear(newYear);
    }
  };


  return (
    <View style={styles.container}>

      {/* Month Title */}
      {attendanceMode &&
        <View style={styles.calendarHeader}>
          <TouchableOpacity onPress={() => changeMonth("prev")}>
            <Feather name="chevron-left" size={18} />
          </TouchableOpacity>

          <Text style={styles.monthTitle}>
            {new Date(currentYear, currentMonth).toLocaleString("default", {
              month: "long",
            })}{" "}
            {currentYear}
          </Text>

          <TouchableOpacity onPress={() => changeMonth("next")}>
            <Feather name="chevron-right" size={18} />
          </TouchableOpacity>
        </View>
      }
      {/* Week Days */}
      <View style={styles.weekRow}>
        {weekDays.map((day, index) => {

          const selected = selectedWeekdays.includes(index);
          const allPast = isWeekdayAllPast(index);

          return (
            <TouchableOpacity
              key={index+1}
              style={styles.weekItem}
              onPress={() => !allPast && onSelectWeekday(index)}
              disabled={!attendanceMode && allPast}
            >
              <View
                style={[
                  styles.weekCircle,
                  selected && !allPast && styles.selectedWeekday,
                  !attendanceMode && allPast && styles.pastWeekday,
                ]}
              >
                <Text
                  style={[
                    styles.weekText,
                    selected && !allPast && styles.selectedWeekdayText,
                    !attendanceMode && allPast && styles.pastText,
                  ]}
                >
                  {day}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Dates */}
      <View style={styles.dateGrid}>
        {dates.map((day, index) => {

          if (!day) {
            return <View key={index+1} style={styles.dateItem} />;
          }

          const selected = selectedSet.has(day);
          const scheduled = scheduledSet.has(day);
          const saved = savedSet.has(day);
          const scheduledSelected = scheduled && selected;
          const past = isPastDate(day);
          const today = isTodayDate(day);

          const status = dateStatusMap?.[day]?.toLowerCase();
          const rejected = status === "rejected";
          const approved = status === "approved";

          let defaultDateStyle;

          if (!attendanceMode) {
            if (approved) defaultDateStyle = styles.approvedDate;
            else if (rejected) defaultDateStyle = styles.rejectedDate;
            else if (scheduled) defaultDateStyle = styles.scheduledDate;
            else if (saved) defaultDateStyle = styles.savedDate;
          }

          return (
            <TouchableOpacity
              key={index + 1}
              style={styles.dateItem}
              onPress={() => onSelectDate(day)}
              disabled={!attendanceMode && past}
            >
              <View
                style={[
                  styles.dateCircle,

                  // DEFAULT MODE
                  defaultDateStyle,

                  // ATTENDANCE MODE
                  attendanceMode && today && styles.attendanceTodayCircle,
                  attendanceMode && !today && status === "approved" && styles.attendanceApprovedDate,
                  attendanceMode && !today && status === "rejected" && styles.attendanceRejectedDate,

                  // ✅ EXISTING (keep if you want)
                  (scheduledSelected || (attendanceMode && selected)) &&
                  styles.scheduledSelectedBorder,

                  // 🔥 FINAL FIX (DO NOT REMOVE, MUST BE LAST)
                  selected && {
                    borderWidth: 2,
                    borderColor: appTheme.COLORS.color1E1E1E,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.dateText,

                    // 🔥 FORCE BASE COLOR FIRST
                    attendanceMode && {
                      color: appTheme.COLORS.color1E1E1E,
                    },

                    // Attendance normal
                    attendanceMode && !today && styles.attendanceText,

                    // Today MUST BE LAST (highest priority)
                    attendanceMode && today && styles.attendanceTodayText,

                    // Default past
                    !attendanceMode && past && styles.pastText,
                  ]}
                >
                  {day}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

    </View>
  );
};

export default ScheduleCalendar;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#EEEEEE",
  },

  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 20,
  },

  monthTitle: {
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    // marginBottom: 18,
    color: "#1E1E1E",
  },

  weekRow: {
    flexDirection: "row",
    marginBottom: 14,
  },

  weekItem: {
    width: "14.28%",
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },

  weekText: {
    fontSize: 14,
    color: "#757575",
  },

  dateGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  dateItem: {
    width: "14.28%",
    alignItems: "center",
    marginBottom: 14,
  },

  scheduledDate: {
    backgroundColor: appTheme.COLORS.colorDAFDD2,
  },

  selectedDate: {
    backgroundColor: appTheme.COLORS.color1E1E1E
  },

  rejectedDate: {
    backgroundColor: appTheme.COLORS.color545454,
  },

  pastDate: {
    backgroundColor: "transparent",
  },

  pastText: {
    color: "#C0C0C0",
  },

  pastWeekday: {
    opacity: 0.35,
  },

  todayCircle: {
    borderWidth: 1.5,
    borderColor: appTheme.COLORS.color1E1E1E,
  },

  dateText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
  },

  selectedText: {
    color: appTheme.COLORS.colorFFFFFF,
  },
  selectedWeekday: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    borderRadius: 20,
  },

  selectedWeekdayText: {
    color: appTheme.COLORS.colorFFFFFF,
  },
  dateCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },

  weekCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  scheduledSelectedBorder: {
    borderWidth: 2,
    borderColor: appTheme.COLORS.color1E1E1E,
  },
  approvedDate: {
    backgroundColor: appTheme.COLORS.colord4AD358, // dark green
  },
  savedDate: {
    backgroundColor: "#D1FAE5", // light green — saved from EditCustomerScreen
  },

  attendanceApprovedDate: {
    backgroundColor: "#D1FAE5", // present
  },
  attendanceRejectedDate: {
    backgroundColor: "#FFE2E2", // absent
  },
  attendanceApprovedText: {
    color: appTheme.COLORS.color1E1E1E,
  },

  attendanceTodayCircle: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
    // borderWidth: 2,
    // borderColor: "#FFFFFF", // 👈 inner contrast
  },
  attendanceTodayText: {
    color: "#FFFFFF", // white text for contrast
  },

  attendanceText: {
    color: appTheme.COLORS.color1E1E1E,
  },
  attendanceSelectedDate: {
    borderWidth: 2,
    borderColor: appTheme.COLORS.color1E1E1E,
    backgroundColor: "transparent",
  },
});
