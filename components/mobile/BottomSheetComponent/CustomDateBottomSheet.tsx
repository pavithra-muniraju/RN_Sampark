import { useEffect, useMemo, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import appTheme from "../../../constants/theme";
import { EmptyModalComponent } from "../EmptyModalComponent";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

export interface DateRange {
  startDate: string;
  endDate: string;
}

interface CustomDateBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onDone: (range: DateRange) => void;
  initialStartDate?: Date | null;
  initialEndDate?: Date | null;
  allowFutureDates?: boolean; // NEW
}

/* -------------------------------------------------------------------------- */
/*                                   CONST                                    */
/* -------------------------------------------------------------------------- */

const WEEK_DAYS: string[] = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

/* -------------------------------------------------------------------------- */
/*                                COMPONENT                                   */
/* -------------------------------------------------------------------------- */

const CustomDateBottomSheet = ({
  visible,
  onClose,
  onDone,
  initialStartDate = null,
  initialEndDate = null,
  allowFutureDates = false, 
}: CustomDateBottomSheetProps) => {
  const todayRaw = new Date();
  const today = new Date(todayRaw.getFullYear(), todayRaw.getMonth(), todayRaw.getDate());

  const [currentMonth, setCurrentMonth] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [startDate, setStartDate] = useState<Date | null>(initialStartDate);
  const [endDate, setEndDate] = useState<Date | null>(initialEndDate);

  useEffect(() => {
    if (!visible) return;
    setStartDate(initialStartDate);
    setEndDate(initialEndDate);
  }, [visible, initialStartDate, initialEndDate]);

  /* ----------------- Date Helpers ----------------- */

  const daysInMonth = (date: Date): number => {
    if (!date) return 0;
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const firstDayIndex = (date: Date): number => {
    if (!date) return 0;
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  }

  const isSameDay = (d1: Date | null, d2: Date | null): boolean => {
    return !!d1 && !!d2 && d1.toDateString() === d2.toDateString();
  }

  const isInRange = (day: Date): boolean =>
    !!startDate && !!endDate && day > startDate && day < endDate;

  const onSelectDate = (day: Date): void => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(day);
      setEndDate(null);
    } else if (day < startDate) {
      setStartDate(day);
    } else {
      setEndDate(day);
    }
  };

  const formatLocal = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  /* ----------------- Calendar Matrix ----------------- */

  const calendarDays = useMemo<(Date | null)[]>(() => {
    if (!currentMonth) return [];

    const totalDays = daysInMonth(currentMonth);
    const startIndex = firstDayIndex(currentMonth);
    const days: (Date | null)[] = [];

    for (let i = 0; i < startIndex; i++) days.push(null);

    for (let d = 1; d <= totalDays; d++) {
      days.push(
        new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d)
      );
    }

    return days;
  }, [currentMonth]);

  /* ----------------- UI ----------------- */

  return (
    <EmptyModalComponent visible={visible} onClose={onClose} scrollEnabled>
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Custom Date</Text>

          <TouchableOpacity onPress={onClose}>
            <Image
              source={require("../../../assets/images/filter-close-circle.png")}
              style={styles.closeIcon}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.separator} />

        {/* Date Inputs */}
        <View style={styles.inputRow}>
          <View style={styles.dateInput}>
            <Text style={styles.inputText}>
              {startDate instanceof Date ? startDate.toDateString() : "Start date"}
            </Text>
            <Image
              source={require("../../../assets/images/calendar2.png")}
              style={styles.calendarIcon}
            />
          </View>

          <Text style={styles.hyphen}>–</Text>

          <View style={styles.dateInput}>
            <Text style={styles.inputText}>
              {endDate instanceof Date ? endDate.toDateString() : "End date"}
            </Text>
            <Image
              source={require("../../../assets/images/calendar2.png")}
              style={styles.calendarIcon}
            />
          </View>
        </View>

        {/* Month Navigation */}
        <View style={styles.monthRow}>
          <TouchableOpacity
            onPress={() =>
              setCurrentMonth(
                new Date(
                  currentMonth.getFullYear(),
                  currentMonth.getMonth() - 1,
                  1
                )
              )
            }
          >
            <Image
              source={require("../../../assets/images/arrow-left.png")}
              style={styles.arrow}
            />
          </TouchableOpacity>

          <Text style={styles.monthText}>
            {currentMonth.toLocaleString("default", {
              month: "long",
              year: "numeric",
            })}
          </Text>

          <TouchableOpacity
            onPress={() =>
              setCurrentMonth(
                new Date(
                  currentMonth.getFullYear(),
                  currentMonth.getMonth() + 1,
                  1
                )
              )
            }
          >
            <Image
              source={require("../../../assets/images/arrow-right.png")}
              style={styles.arrow}
            />
          </TouchableOpacity>
        </View>

        {/* Week Days */}
        <View style={styles.weekRow}>
          {WEEK_DAYS.map((day) => (
            <Text key={day} style={styles.weekText}>
              {day[0]}
            </Text>
          ))}
        </View>

        {/* Calendar */}
        <View style={styles.calendarGrid}>
          {calendarDays.map((day, index) => {
            if (!day) {
              return <View key={`${day}-${index}`} style={styles.dayCell} />;
            }

            const isStart = isSameDay(day, startDate);
            const isEnd = isSameDay(day, endDate);
            const inRange = isInRange(day);
            const isFuture = !allowFutureDates && day > today;

            return (
              <TouchableOpacity
                key={`${day}-${index}`}
                style={[styles.dayCell, inRange && styles.rangeCell]}
                onPress={() => !isFuture && onSelectDate(day)}
                disabled={isFuture}
              >
                <View
                  style={[
                    styles.dayCircle,
                    (isStart || isEnd) && styles.daySelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.dayText,
                      (isStart || isEnd) && styles.dayTextSelected,
                      isFuture && { color: '#ccc' }
                    ]}
                  >
                    {day.getDate()}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.separator} />

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={onClose}
            activeOpacity={0.8}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.doneBtn,
              !(startDate && endDate) && { opacity: 0.5 },
            ]}
            disabled={!(startDate && endDate)}
            onPress={() => {
              if (startDate && endDate) {
                onDone({
                  startDate: formatLocal(startDate),
                  endDate: formatLocal(endDate)
                });
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.doneText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </EmptyModalComponent>
  );
};

export default CustomDateBottomSheet;

/* -------------------------------------------------------------------------- */
/*                                   STYLES                                   */
/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  modal: {
    justifyContent: "flex-end",
    margin: 0,
  },

  sheet: {
    backgroundColor: appTheme.COLORS.colorFFFFFF,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    // paddingBottom: 28,
    elevation: 12,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 18,
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },

  closeIcon: {
    width: 24,
    height: 24,
  },

  separator: {
    height: 1,
    backgroundColor: appTheme.COLORS.colorEEEEEE,
  },

  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginTop: 15,
  },

  dateInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: appTheme.COLORS.colorDEDEDE,
    borderRadius: 10,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  inputText: {
    fontSize: 14,
    color: appTheme.COLORS.color1E1E1E,
  },

  calendarIcon: {
    width: 16,
    height: 16,
  },

  hyphen: {
    marginHorizontal: 10,
    fontSize: 18,
    color: appTheme.COLORS.colorDEDEDE,
  },

  monthRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 14,
  },

  arrow: {
    marginHorizontal: 24,
    width: 16,
    height: 16,
  },

  monthText: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
  },

  weekRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingHorizontal: 12,
    marginTop: 20,
  },

  weekText: {
    fontSize: 16,
    color: appTheme.COLORS.color545454,
  },

  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 12,
    marginTop: 20,
    // marginBottom: 20,
  },

  dayCell: {
    width: "14.28%",
    alignItems: "center",
  },

  rangeCell: {
    backgroundColor: appTheme.COLORS.colorF4F8FC,
  },

  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
  },

  daySelected: {
    backgroundColor: appTheme.COLORS.color1E1E1E,
  },

  dayText: {
    fontSize: 16,
  },

  dayTextSelected: {
    color: appTheme.COLORS.colorFFFFFF,
    fontWeight: "600",
  },

  footer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 12,
    paddingBottom: 20
  },

  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: appTheme.COLORS.color1E1E1E,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },

  cancelText: {
    fontSize: 15,
    color: appTheme.COLORS.color1E1E1E,
    fontWeight: "500",
  },

  doneBtn: {
    flex: 1,
    backgroundColor: appTheme.COLORS.color1E1E1E,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },

  doneText: {
    fontSize: 15,
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
