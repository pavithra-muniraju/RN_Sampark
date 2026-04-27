import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  title: string;
  onClose: () => void;
}

const CalendarHeader = ({ title, onClose }: Props) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onClose}>
        <Feather name="x" size={22} color="#1E1E1E" />
      </TouchableOpacity>

      <Text style={styles.title}>{title}</Text>
    </View>
  );
};

export default CalendarHeader;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 12,
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    marginLeft: 14,
  },
});