import appTheme from "@/constants/theme";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import MonthChip from "./MonthChip";


interface Props {
  months: string[];
  selectedMonth: string | null;
  onMonthPress: (month: string) => void;
}

const CreateScheduleMonthCard = ({
  months,
  selectedMonth,
  onMonthPress,
}: Props) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Select Month</Text>

      <View style={styles.container}>
        {months.map((month) => (
          <MonthChip
            key={month}
            month={month}
            selected={selectedMonth === month}
            onPress={() => onMonthPress(month)}
          />
        ))}
      </View>
    </View>
  );
};

export default CreateScheduleMonthCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#EEEEEE",
  },

  title: {
    fontSize: 14,
    marginBottom: 12,
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
    color: appTheme.COLORS.color1E1E1E,
  },

  container: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
});