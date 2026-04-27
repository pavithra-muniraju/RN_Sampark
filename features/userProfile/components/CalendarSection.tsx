import ScheduleCalendar from "@/features/createSchedule/components/ScheduleCalendar";
import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";


export default function CalendarSection({ visible, onToggle }: any) {
  return (
    <View style={styles.container}>
      
      <View style={styles.header}>
        <Text style={styles.title}>December 2025</Text>

        <View style={styles.nav}>
          <Feather name="chevron-left" size={18} />
          <Feather name="chevron-right" size={18} />
        </View>
      </View>

      {visible && (
        <ScheduleCalendar
          month={11}
          year={2025}
          selectedDates={[8]}
          scheduledDates={[1,2,3,5]}
          savedDates={[20,21,22]}
          dateStatusMap={{
            4: "rejected",
            5: "approved",
          }}
          onSelectDate={() => {}}
          onSelectWeekday={() => {}}
          selectedWeekdays={[]}
        />
      )}

      <TouchableOpacity onPress={onToggle} style={styles.toggle}>
        <Text>{visible ? "Hide Calendar" : "View Calendar"}</Text>
        <Feather
          name={visible ? "chevron-up" : "chevron-down"}
          size={16}
        />
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  title: {
    fontWeight: "600",
  },
  nav: {
    flexDirection: "row",
    gap: 10,
  },
  toggle: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
    gap: 6,
  },
});