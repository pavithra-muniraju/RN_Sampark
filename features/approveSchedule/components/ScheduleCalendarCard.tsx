

import React, { useState } from "react";
import { StyleSheet, View } from "react-native";

import ScheduleCalendar from "@/features/createSchedule/components/ScheduleCalendar";
import ScheduleLegend from "./ScheduleLegend";

interface Props {
  month: number | undefined;
  scheduledDates: number[];
  dateStatusMap: Record<number, string>;
  selectedDates: number[];
  onDateEdit: (day: number) => void;
};

const ScheduleCalendarCard = ({
  month,
  scheduledDates,
  dateStatusMap,
  selectedDates,
  onDateEdit,
}: Props) => {

  const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>([]);

  const year = 2026;
  const jsMonth = month ? month - 1 : 0;

  const onSelectDate = (day: number) => {

    // allow edit only if scheduled
    if (!scheduledDates.includes(day)) return;

    onDateEdit(day);
  };

  const onSelectWeekday = () => { };
  console.log('SCHEDULE DATES--', dateStatusMap);

  return (
    <View style={styles.container}>
      <ScheduleCalendar
        month={jsMonth}
        year={year}
        scheduledDates={scheduledDates}
        dateStatusMap={dateStatusMap}
        selectedDates={selectedDates}
        selectedWeekdays={selectedWeekdays}
        onSelectDate={onSelectDate}
        onSelectWeekday={onSelectWeekday}
      />

      <ScheduleLegend />
    </View>
  );
};

export default ScheduleCalendarCard;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 18,
    marginTop: 10,
  },
});