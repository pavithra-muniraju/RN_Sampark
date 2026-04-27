import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

const ApprovalTabs = ({ tab, setTab }:any) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.tab, tab === "received" && styles.active]}
        onPress={() => setTab("received")}
      >
        <Text style={styles.text}>Received</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tab, tab === "sent" && styles.active]}
        onPress={() => setTab("sent")}
      >
        <Text style={styles.text}>Sent</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ApprovalTabs;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    marginHorizontal: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  active: {
    borderBottomWidth: 3,
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
  },
});