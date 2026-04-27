import appTheme, { FONT_FAMILY } from "@/constants/theme";
import React from "react";
import { StyleSheet, Text } from "react-native";

const SectionHeader = ({ title }: { title: string }) => {
  return <Text style={styles.title}>{title}</Text>;
};

export default SectionHeader;

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontFamily: FONT_FAMILY.archivoFont,
    fontWeight: "700",
    color: appTheme.COLORS.color1E1E1E,
    marginVertical: 10,
  },
});