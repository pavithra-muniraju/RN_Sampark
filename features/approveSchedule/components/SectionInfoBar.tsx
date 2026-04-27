import appTheme from "@/constants/theme";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

const SenderInfoBar = ({ name, role, date }:any) => {
  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.text}>Sent by {name}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{role}</Text>
        </View>
      </View>
      <Text style={styles.date}>On {date ?? ''}</Text>
    </View>
  );
};

export default SenderInfoBar;

const styles = StyleSheet.create({

  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: appTheme.COLORS.colorFFFFFF
  },

  left: {
    flexDirection: "row",
    alignItems: "center",
  },

  text: {
    fontSize: 14,
  },

  badge: {
    backgroundColor: "#F1E3D3",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 8,
  },

  badgeText: {
    fontSize: 12,
  },

  date: {
    fontSize: 14,
    color: "#555",
  },
  });
