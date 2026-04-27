import appTheme from "@/constants/theme";
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

interface Props {
  month: string;
  selected: boolean;
  onPress: () => void;
}

const MonthChip = ({ month, selected, onPress }: Props) => {
  return (
    <TouchableOpacity
      style={[styles.chip, selected && styles.selected]}
      onPress={onPress}
    >
      <Text style={[styles.text, selected && styles.selectedText]}>
        {month}
      </Text>
    </TouchableOpacity>
  );
};

export default MonthChip;

const styles = StyleSheet.create({
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    marginRight: 10,
    marginBottom: 10,
  },

  selected: {
    backgroundColor: "#1E1E1E",
    borderColor: "#1E1E1E",
  },

  text: {
    fontSize: 14,
    color: "#545454",
    fontFamily: appTheme.FONT_FAMILY.archivoFont,
  },

  selectedText: {
    color: "#FFFFFF",
  },
});