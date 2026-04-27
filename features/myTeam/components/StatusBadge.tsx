import appTheme, { FONT_FAMILY } from "@/constants/theme";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

const StatusBadge = ({ label, role }: { label: string }) => {
  return (
    <View style={styles.badge}>
      <Text style={styles.text}>{label}</Text>
    </View>
  );
};

export default StatusBadge;

const styles = StyleSheet.create({
  badge: {
    backgroundColor: appTheme.COLORS.colorF5ECE2,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginRight: 10,
  },

  text: {
    fontSize: 12,
    fontFamily: FONT_FAMILY.archivoFont,
    fontWeight: "600",
    color: appTheme.COLORS.color545454,
  },
});