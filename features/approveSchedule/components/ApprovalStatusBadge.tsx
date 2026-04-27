import appTheme from "@/constants/theme";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

type StatusKey = keyof typeof STATUS_CONFIG;

const STATUS_CONFIG = {
  approved: {
    bg: "#E6F7EC",
    dot: "#28A745",
    text: "#1E7E34",
  },
  "partially approved": {
    bg: "#FFF5CC",
    dot: "#F4C430",
    text: "#8A6D00",
  },
   rejected: {
    bg: "#F2F2F2", // optional: light grey background
    dot: appTheme.COLORS.color545454,
    text: appTheme.COLORS.color545454,
  },
} as const;

type Props = {
  status?: string; // NOT any
};
const ApprovalStatusBadge = ({ status }: any ) => {
    const key = (status || "").toLowerCase();

  const config =
    key in STATUS_CONFIG
      ? STATUS_CONFIG[key as StatusKey]
      : STATUS_CONFIG.approved;
  return (
       <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <View style={[styles.dot, { backgroundColor: config.dot }]} />
      <Text style={[styles.text, { color: config.text }]}>
        {status}
      </Text>
    </View>
  );
};

export default ApprovalStatusBadge;

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF5CC",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 10,
    alignSelf: "flex-start",
  },
  dot: {
    width: 8,
    height: 8,
    backgroundColor: "#F4C430",
    borderRadius: 10,
    marginRight: 6,
  },
  text: {
    fontSize: 13,
  },
});