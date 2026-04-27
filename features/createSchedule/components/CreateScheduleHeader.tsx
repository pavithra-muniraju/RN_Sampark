import appTheme from "@/constants/theme";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface Props {
  title: string;
  showDoneButton?: boolean;
  onDonePress?: () => void;
}

const CreateScheduleHeader = ({ title, showDoneButton, onDonePress }: Props) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => router.back()}>
        <Feather
          name="arrow-left"
          size={22}
          color={appTheme.COLORS.color1E1E1E}
        />
      </TouchableOpacity>

      <Text style={styles.title}>{title}</Text>

      {showDoneButton ? (
        <TouchableOpacity onPress={onDonePress} style={styles.doneButton}>
          <Feather name="check" size={16} color={appTheme.COLORS.color1E1E1E} />
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.placeholder} />
      )}
    </View>
  );
};

export default CreateScheduleHeader;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: "space-between",
  },

  title: {
    fontSize: 18,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    flex: 1,
    marginLeft: 12,
  },

  doneButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  doneText: {
    fontSize: 16,
    fontWeight: "600",
    color: appTheme.COLORS.color1E1E1E,
    textDecorationLine: "underline",
  },

  placeholder: {
    width: 60,
  },
});