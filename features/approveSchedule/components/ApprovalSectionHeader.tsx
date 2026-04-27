import React from "react";
import { StyleSheet, Text, View } from "react-native";

const ApprovalSectionHeader = ({ title }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{title}</Text>
    </View>
  );
};

export default ApprovalSectionHeader;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
  },
});