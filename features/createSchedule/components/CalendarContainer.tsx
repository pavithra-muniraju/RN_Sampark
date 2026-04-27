import ScheduleCalendar from "@/features/createSchedule/components/ScheduleCalendar";
import React from "react";
import { StyleSheet, View } from "react-native";

interface Props {
  month: number;
  year: number;
  selectedDates: number[];
  scheduledDates: number[];
  savedDates?: number[];
  selectedWeekdays: number[];
  onSelectDate: (day: number) => void;
  onSelectWeekday: (weekday: number) => void;
  dateStatusMap?: Record<number, string>;
}

const CalendarContainer = ({
  month,
  year,
  selectedDates,
  scheduledDates,
  savedDates,
  onSelectDate,
  onSelectWeekday,
  selectedWeekdays,
   dateStatusMap,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <ScheduleCalendar
        month={month}
        year={year}
        selectedDates={selectedDates}
        scheduledDates={scheduledDates}
        savedDates={savedDates}
        selectedWeekdays={selectedWeekdays}
        onSelectDate={onSelectDate}
        onSelectWeekday={onSelectWeekday}
        dateStatusMap={dateStatusMap}
      />
    </View>
  );
};

export default CalendarContainer;

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 18,
  },
});