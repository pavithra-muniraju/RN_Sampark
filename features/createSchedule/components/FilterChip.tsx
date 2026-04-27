import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";

interface Props {
  title: string;
  icon?: "dropdown" | "calendar";
  onPress?: () => void;
}

const FilterChip = ({ title, icon, onPress }: Props) => {
  return (
    <TouchableOpacity style={styles.chip} onPress={onPress}>
      <Text style={styles.text}>{title}</Text>

      {icon === "dropdown" && (
        <Feather
          name="chevron-down"
          size={16}
          color="#1E1E1E"
          style={styles.icon}
        />
      )}

      {icon === "calendar" && (
        <Feather
          name="calendar"
          size={16}
          color="#1E1E1E"
          style={styles.icon}
        />
      )}
    </TouchableOpacity>
  );
};

export default FilterChip;

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    marginRight: 10,
    backgroundColor: "#FFFFFF",
  },
  text: {
    fontSize: 14,
    color: "#1E1E1E",
    fontWeight: "500",
  },
  icon: {
    marginLeft: 6,
  },
});