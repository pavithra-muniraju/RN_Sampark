import { useEffect, useMemo, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { EmptyModalComponent } from "../EmptyModalComponent";

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

export interface DateRange {
  startDate: string;
  endDate: string;
}

export type FilterValues = {
  lastDispatch?: string;
  dateRange?: DateRange;
};

interface OrdersFilterBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  onApply: (values: FilterValues) => void;
  initialValues?: FilterValues;
}

const TABS = [
  { id: "dispatch", title: "Last Dispatch" },
  { id: "custom", title: "Custom Date" },
];

const DISPATCH_OPTIONS = ["Last 7 days", "Last 15 days", "Last 30 days"];
const WEEK_DAYS: string[] = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

/* -------------------------------------------------------------------------- */
/*                                COMPONENT                                   */
/* -------------------------------------------------------------------------- */

const OrdersFilterBottomSheet = ({
  visible,
  onClose,
  onApply,
  initialValues,
}: OrdersFilterBottomSheetProps) => {
  const [activeTab, setActiveTab] = useState("dispatch");

  // Last Dispatch State
  const [selectedDispatch, setSelectedDispatch] = useState<string | undefined>(
    initialValues?.lastDispatch
  );

  // Calendar State
  const todayRaw = new Date();
  const today = new Date(todayRaw.getFullYear(), todayRaw.getMonth(), todayRaw.getDate());
  const [currentMonth, setCurrentMonth] = useState<Date>(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );

  const [startDate, setStartDate] = useState<Date | null>(
    initialValues?.dateRange?.startDate ? new Date(initialValues.dateRange.startDate) : null
  );
  const [endDate, setEndDate] = useState<Date | null>(
    initialValues?.dateRange?.endDate ? new Date(initialValues.dateRange.endDate) : null
  );

  useEffect(() => {
    if (visible && initialValues) {
      setSelectedDispatch(initialValues.lastDispatch);
      if (initialValues.dateRange) {
        setStartDate(new Date(initialValues.dateRange.startDate));
        setEndDate(new Date(initialValues.dateRange.endDate));
      }
    }
  }, [visible, initialValues]);

  /* ----------------- Date Helpers ----------------- */

  const daysInMonth = (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const firstDayIndex = (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const isSameDay = (d1: Date | null, d2: Date | null): boolean => {
    return !!d1 && !!d2 && d1.toDateString() === d2.toDateString();
  };

  const isInRange = (day: Date): boolean =>
    !!startDate && !!endDate && day > startDate && day < endDate;

  const onSelectDate = (day: Date): void => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(day);
      setEndDate(null);
      // If we select a custom date, clear the "Last Dispatch" radio selection
      setSelectedDispatch(undefined);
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

  const calendarDays = useMemo<(Date | null)[]>(() => {
    const totalDays = daysInMonth(currentMonth);
    const startIndex = firstDayIndex(currentMonth);
    const days: (Date | null)[] = [];

    for (let i = 0; i < startIndex; i++) days.push(null);

    for (let d = 1; d <= totalDays; d++) {
      days.push(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d));
    }

    return days;
  }, [currentMonth]);

  const handleClearAll = () => {
    setSelectedDispatch(undefined);
    setStartDate(null);
    setEndDate(null);
  };

  const handleApply = () => {
    let finalRange: DateRange | undefined;

    if (selectedDispatch) {
      const today = new Date();
      const todayStr = today.toISOString().split("T")[0];
      const start = new Date();

      if (selectedDispatch === "Last 7 days") start.setDate(today.getDate() - 7);
      else if (selectedDispatch === "Last 15 days") start.setDate(today.getDate() - 15);
      else if (selectedDispatch === "Last 30 days") start.setDate(today.getDate() - 30);

      finalRange = {
        startDate: start.toISOString().split("T")[0],
        endDate: todayStr,
      };
    } else if (startDate && endDate) {
      finalRange = {
        startDate: formatLocal(startDate),
        endDate: formatLocal(endDate),
      };
    }

    if (finalRange) {
      onApply({
        lastDispatch: selectedDispatch,
        dateRange: finalRange,
      });
    }
    onClose();
  };

  return (
    <EmptyModalComponent visible={visible} onClose={onClose}>
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Filters</Text>
          <TouchableOpacity onPress={onClose}>
            <Image
              source={require("../../../assets/images/filter-close-circle.png")}
              style={styles.closeIcon}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.separator} />

        <View style={styles.mainContent}>
          {/* Left Navigation */}
          <View style={styles.leftNav}>
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.leftItem, active && styles.leftItemActive]}
                  onPress={() => setActiveTab(tab.id)}
                >
                  <Text style={[styles.leftLabel, active && styles.leftLabelActive]}>
                    {tab.title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Right Content */}
          <View style={styles.rightContent}>
            {activeTab === "dispatch" ? (
              <View style={styles.dispatchContainer}>
                <Text style={styles.dispatchTitle}>No Dispatch in :</Text>
                {DISPATCH_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option}
                    style={styles.radioRow}
                    onPress={() => {
                      setSelectedDispatch(option);
                      // Clear date range if radio is selected
                      setStartDate(null);
                      setEndDate(null);
                    }}
                  >
                    <Image
                      source={
                        selectedDispatch === option
                          ? require("../../../assets/images/radio-selected.png")
                          : require("../../../assets/images/radio-unselected.png")
                      }
                      style={styles.radioIcon}
                    />
                    <Text style={styles.radioLabel}>{option}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.calendarContainer}>
                <View style={styles.monthRow}>
                  <TouchableOpacity
                    onPress={() =>
                      setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))
                    }
                  >
                    <Image source={require("../../../assets/images/arrow-left.png")} style={styles.arrow} />
                  </TouchableOpacity>
                  <Text style={styles.monthText}>
                    {currentMonth.toLocaleString("default", { month: "long", year: "numeric" })}
                  </Text>
                  <TouchableOpacity
                    onPress={() =>
                      setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))
                    }
                  >
                    <Image source={require("../../../assets/images/arrow-right.png")} style={styles.arrow} />
                  </TouchableOpacity>
                </View>

                <View style={styles.weekRow}>
                  {WEEK_DAYS.map((day) => (
                    <Text key={day} style={styles.weekText}>{day[0]}</Text>
                  ))}
                </View>

                <View style={styles.calendarGrid}>
                  {calendarDays.map((day, index) => {
                    if (!day) return <View key={`${day}-${index}`} style={styles.dayCell} />;
                    const isStart = isSameDay(day, startDate);
                    const isEnd = isSameDay(day, endDate);
                    const inRange = isInRange(day);
                    const isFuture = day > today;

                    return (
                      <TouchableOpacity
                        key={`${day}-${index}`}
                        style={[styles.dayCell, inRange && styles.rangeCell]}
                        onPress={() => !isFuture && onSelectDate(day)}
                        disabled={isFuture}
                      >
                        <View style={[styles.dayCircle, (isStart || isEnd) && styles.daySelected]}>
                          <Text style={[styles.dayText, (isStart || isEnd) && styles.dayTextSelected, isFuture && { color: "#ccc" }]}>
                            {day.getDate()}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </ScrollView>
            )}
          </View>
        </View>

        <View style={styles.separator} />

        {/* Footer */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.clearBtn} onPress={handleClearAll}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
            <Text style={styles.applyText}>Apply</Text>
          </TouchableOpacity>
        </View>
      </View>
    </EmptyModalComponent>
  );
};

export default OrdersFilterBottomSheet;

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1E1E1E",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  closeIcon: {
    width: 24,
    height: 24,
  },
  separator: {
    height: 1,
    backgroundColor: "#EEEEEE",
  },
  mainContent: {
    flexDirection: "row",
    height: 380, // Fixed height for consistency
  },
  leftNav: {
    width: "35%",
    borderRightWidth: 1,
    borderRightColor: "#EEEEEE",
    backgroundColor: "#F9F9F9",
  },
  leftItem: {
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  leftItemActive: {
    backgroundColor: "#FFFFFF",
    borderLeftWidth: 4,
    borderLeftColor: "#1E1E1E",
  },
  leftLabel: {
    fontSize: 14,
    color: "#666",
    fontFamily: "Archivo-VariableFont_wdth-wght",
  },
  leftLabelActive: {
    color: "#1E1E1E",
    fontWeight: "700",
  },
  rightContent: {
    flex: 1,
    padding: 16,
  },
  dispatchContainer: {
    paddingTop: 8,
  },
  dispatchTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E1E",
    marginBottom: 16,
  },
  radioRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  radioIcon: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  radioLabel: {
    fontSize: 14,
    color: "#1E1E1E",
  },
  calendarContainer: {
    paddingBottom: 20,
  },
  monthRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  arrow: {
    width: 16,
    height: 16,
    tintColor: "#1E1E1E",
  },
  monthText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1E1E1E",
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 12,
  },
  weekText: {
    fontSize: 12,
    color: "#666",
    width: "14.28%",
    textAlign: "center",
  },
  calendarGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  rangeCell: {
    backgroundColor: "#F4F8FC",
  },
  dayCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  daySelected: {
    backgroundColor: "#1E1E1E",
  },
  dayText: {
    fontSize: 14,
    color: "#1E1E1E",
  },
  dayTextSelected: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    padding: 20,
    gap: 12,
  },
  clearBtn: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#1E1E1E",
    alignItems: "center",
    justifyContent: "center",
  },
  clearText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E1E1E",
  },
  applyBtn: {
    flex: 1,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#1E1E1E",
    alignItems: "center",
    justifyContent: "center",
  },
  applyText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
});
